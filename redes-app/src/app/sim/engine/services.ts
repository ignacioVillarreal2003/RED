import { bcast, canon, netOf, inNet, plus } from './addr';
import { Dev, Iface, L4, Pkt, Pool, SPEC, short } from './model';
import type { Net } from './net';
import { a4, announce, owns, send } from './ip';
import { Conn, Handlers, close, connect, write } from './tcp';
import { ripIn } from './routing';

/** Servicios de aplicación: DHCP, DNS, web y FTP. Todos usan paquetes de la propia red simulada. */

type Udp = Extract<L4, { k: 'udp' }>;
const udp = (sp: number, dp: number, app: string, d: any, len: number): Udp => ({ k: 'udp', sp, dp, app, d, len });

export function hookServices(net: Net, all: Dev[], was: Map<Iface, boolean>) {
  for (const d of all) for (const i of d.ifs) {
    const r = i.rt! as any;
    if (!i.dhcp || !r.up || !was.get(i)) { if (r.ip) { r.ip = r.len = r.gw = r.dns = undefined; r.apipa = false; } if (!i.dhcp) r.xid = 0; }
    if (i.dhcp && r.up && !r.ip && !r.xid) discover(net, d, i);
    if (!r.up) r.xid = 0;
  }
}
// ---------- Cliente DHCP ----------
export function discover(net: Net, d: Dev, i: Iface, n = 0) {
  const r = i.rt! as any, xid = net.id();
  r.xid = xid; r.off = null;
  net.at(n ? 0 : 10, () => { if (r.xid === xid && r.up) send(net, d, '255.255.255.255', udp(68, 67, 'DHCP', { op: 'Discover', xid, mac: i.mac }, 300), 308, { src: '0.0.0.0', ifn: i.n }); });
  net.at(2000 * 2 ** n, () => {
    if (r.xid !== xid || (r.ip && !r.apipa)) return;
    if (n < 2) return discover(net, d, i, n + 1);
    r.xid = -1;
    if (SPEC[d.kind].host) { const h = parseInt(i.mac.slice(-4), 16); r.ip = `169.254.${(h >> 8) || 1}.${(h & 255) || 1}`; r.len = 16; r.apipa = true; r.gw = r.dns = undefined; }
    net.at(60000, () => { if (r.xid === -1 && r.up && i.dhcp) discover(net, d, i); });
  });
}
export function release(net: Net, d: Dev, i: Iface) {
  const r = i.rt! as any;
  if (r.ip && r.srv) send(net, d, r.srv, udp(68, 67, 'DHCP', { op: 'Release', mac: i.mac, ci: r.ip }, 300), 308);
  r.ip = r.len = r.gw = r.dns = r.srv = undefined; r.apipa = false; r.xid = -2;
}
function dhcpClient(net: Net, d: Dev, i: Iface, m: any) {
  const r = i.rt! as any;
  if (!i.dhcp || m.mac !== i.mac || m.xid !== r.xid) return net.note('No es la respuesta a su pedido. La ignora.');
  if (m.op === 'Offer' && !r.off) {
    r.off = m.yi; net.note(`Acepta la primera oferta: ${m.yi}. La pide a todos para que los demás servidores se enteren.`);
    send(net, d, '255.255.255.255', udp(68, 67, 'DHCP', { op: 'Request', xid: m.xid, mac: i.mac, yi: m.yi, srv: m.srv }, 300), 308, { src: '0.0.0.0', ifn: i.n });
  } else if (m.op === 'Ack') {
    Object.assign(r, { ip: m.yi, len: m.len, gw: m.gw, dns: m.dns, srv: m.srv, lease: net.t, apipa: false });
    net.note(`Configura ${m.yi}/${m.len}${m.gw ? `, puerta de enlace ${m.gw}` : ''}${m.dns ? ` y DNS ${m.dns}` : ''}.`);
    announce(net, d, i);
  }
}
// ---------- Servidor DHCP ----------
export const poolNet = (p: Pool) => ({ net: p.net ?? netOf(p.from ?? '0.0.0.0', p.len ?? 24), len: p.len ?? 24 });
/** Reparte direcciones. Salta la puerta de enlace: IOS la descubriría con el ping previo a cada oferta. */
function dhcpServer(net: Net, d: Dev, i: Iface, m: any) {
  if (m.op === 'Release') { d.rt.leases.delete(m.ci); return; }
  const me = a4(i)?.a, near = m.gi ?? me;
  const pool = d.g.pools?.find(p => { const n = poolNet(p); return near && inNet(near, n.net, n.len); });
  if (!pool) return net.note(near ? `No tiene ningún grupo de direcciones para la red de ${near}.` : 'No tiene dirección en esa interfaz.', true);
  const { net: base, len } = poolNet(pool), L: Map<string, any> = d.rt.leases;
  const answer = (op: string, yi: string) => {
    const b = udp(67, m.gi ? 67 : 68, 'DHCP', { op, xid: m.xid, mac: m.mac, yi, len, gw: pool.gw, dns: pool.dns, srv: me, gi: m.gi }, 300);
    send(net, d, m.gi ?? '255.255.255.255', b, 308, m.gi ? {} : { ifn: i.n, src: me });
  };
  if (m.op === 'Discover') {
    let ip = [...L].find(([a, l]) => l.mac === m.mac && inNet(a, base, len))?.[0];
    const fresh = !ip;
    if (!ip) {
      const first = pool.from ?? plus(base, 1), max = pool.max ?? 2 ** (32 - len) - 2;
      for (let k = 0; k < Math.min(max, 2000); k++) {
        const a = plus(first, k);
        if (!inNet(a, base, len) || a === bcast(base, len)) break;
        if (a === pool.gw || d.g.excluded?.some(([x, y]) => cmpIp(a, x) >= 0 && cmpIp(a, y) <= 0) || owns(d, a) || (L.has(a) && !(L.get(a).offer && net.t - L.get(a).t > 60000))) continue;
        ip = a; break;
      }
    }
    if (!ip) return net.note('No le quedan direcciones libres en el grupo.', true);
    if (!L.has(ip)) L.set(ip, { mac: m.mac, t: net.t, offer: true });
    // IOS comprueba con un ping que una dirección nueva esté libre. Por eso un router doméstico suele contestar antes.
    const offer = ip, wait = fresh && !!SPEC[d.kind].ios;
    net.note(wait ? `Comprueba con un ping que ${ip} esté libre, y después la ofrece.` : `Ofrece ${ip} del grupo ${pool.name}.`);
    if (wait) net.at(500, () => { if (L.get(offer)?.mac === m.mac) answer('Offer', offer); }); else answer('Offer', offer);
  } else if (m.op === 'Request') {
    if (m.srv !== me) { for (const [a, l] of L) if (l.mac === m.mac && l.offer) L.delete(a); return net.note('El cliente eligió otro servidor. Libera la oferta.'); }
    L.set(m.yi, { mac: m.mac, t: net.t, pool: pool.name }); net.note(`Confirma ${m.yi} y lo anota en su tabla.`); answer('Ack', m.yi);
  }
}
const cmpIp = (a: string, b: string) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 4; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; };

export function udpIn(net: Net, d: Dev, i: Iface, p: Pkt): boolean {
  const b = p.b as Udp;
  if (b.dp === 67) {
    const m = b.d;
    if (m.gi && owns(d, m.gi)) { // el relay devuelve la respuesta al cliente
      const o = owns(d, m.gi)!; net.note(`Es relay de esa red: entrega la respuesta por ${short(o.n)}.`);
      send(net, d, '255.255.255.255', udp(67, 68, 'DHCP', { ...m, gi: undefined }, 300), 308, { ifn: o.n, src: m.gi }); return true;
    }
    if (i.helper && !m.gi && p.dst === '255.255.255.255') { net.note(`ip helper-address: reenvía el pedido a ${i.helper}.`); send(net, d, i.helper, udp(67, 67, 'DHCP', { ...m, gi: a4(i)?.a }, 300), 308); return true; }
    if ((SPEC[d.kind].ios && d.g.pools?.length) || d.g.dhcpd) { dhcpServer(net, d, i, m); return true; }
    net.note('No tiene servicio DHCP. Lo ignora.'); return p.dst === '255.255.255.255';
  }
  if (b.dp === 68) { dhcpClient(net, d, i, b.d); return true; }
  if (b.dp === 520) return ripIn(net, d, i, p.src, b.d);
  if (b.dp === 53 && d.g.dnsd?.on) { dnsServer(net, d, p, b); return true; }
  const h = d.rt.udp.get(b.dp);
  if (h) { h(b.d); return true; }
  return false;
}
// ---------- DNS ----------
function findName(d: Dev, q: string, t: string): string | null {
  let n = q.toLowerCase().replace(/\.$/, '');
  for (let k = 0; k < 6; k++) {
    const r = d.g.dnsd!.recs.filter(x => x.n.toLowerCase() === n), hit = r.find(x => x.t === t);
    if (hit) return hit.v;
    const c = r.find(x => x.t === 'CNAME'); if (!c) return null;
    n = c.v.toLowerCase();
  }
  return null;
}
function dnsServer(net: Net, d: Dev, p: Pkt, b: Udp) {
  const answer = (ans: string | null) => send(net, d, p.src, udp(53, b.sp, 'DNS', { ...b.d, ans }, 80), 88, { src: p.dst, tag: p.tag });
  const ans = findName(d, b.d.q, b.d.t), up = d.g.dnsd!.fwd || (d.kind === 'home' ? dnsOf(d) : undefined);
  if (ans || !up) { net.note(ans ? `Encuentra el registro: ${ans}.` : `No tiene ningún registro ${b.d.t} para ${b.d.q}.`); answer(ans); return; }
  net.note(`No lo tiene. Le pregunta a ${up}.`);
  ask(net, d, up, b.d.q, b.d.t, r => answer(r ?? null));
}
export const dnsOf = (d: Dev): string | undefined => { const i = d.ifs.find(x => x.dhcp && x.rt?.dns); return (d.g.autoDns === false ? undefined : i?.rt?.dns) ?? (d.g.dns || d.g.nameServer); };
function ask(net: Net, d: Dev, server: string, q: string, t: string, cb: (r: string | null | undefined) => void, tag = net.id()) {
  const port = 49152 + (net.id() % 16000); let done = false;
  const end = (r: string | null | undefined) => { if (done) return; done = true; d.rt.udp.delete(port); cb(r); };
  d.rt.udp.set(port, (m: any) => end(m.ans));
  const go = (n: number) => { if (done) return; if (n > 2) return end(undefined); if (!send(net, d, server, udp(port, 53, 'DNS', { q, t }, 60), 68, { tag })) { net.at(1, () => end(undefined)); return; } net.at(1500, () => go(n + 1)); };
  go(0);
}
export type Resolved = { ip: string; server?: string; cached?: boolean } | { ip: null; why: 'none' | 'noserver' | 'timeout'; server?: string; tag?: number };
/** Resuelve un nombre con el servidor configurado. Una dirección se devuelve tal cual. */
export function resolve(net: Net, d: Dev, name: string, cb: (r: Resolved) => void, o: { server?: string; type?: 'A' | 'AAAA'; fresh?: boolean } = {}) {
  const lit = canon(name);
  if (lit) return cb({ ip: lit });
  const own = d.g.hosts?.[name.toLowerCase()];
  if (own) return cb({ ip: own });
  const k = name.toLowerCase(), c = d.rt.dns.get(k);
  if (!o.fresh && c && net.t - c.t < 300000) return cb({ ip: c.ip, cached: true });
  const s = o.server ?? dnsOf(d);
  if (!s) return void net.at(1, () => cb({ ip: null, why: 'noserver' }));
  const tag = net.id();
  const got = (r: string | null | undefined, last: boolean) => {
    if (r) { d.rt.dns.set(k, { ip: canon(r) ?? r, t: net.t }); cb({ ip: canon(r) ?? r, server: s }); }
    else if (r === undefined) cb({ ip: null, why: 'timeout', server: s, tag });
    else if (last) cb({ ip: null, why: 'none', server: s });
    else ask(net, d, s, name, 'AAAA', x => got(x, true), tag);
  };
  ask(net, d, s, name, o.type ?? 'A', r => got(r, !!o.type), tag);
}

// ---------- Servidores TCP ----------
/** Las sesiones remotas las registra la terminal, para no acoplar el motor con ella. */
export const remote: { open?: (net: Net, d: Dev, c: Conn) => void } = {};
export function listener(net: Net, d: Dev, port: number): (Handlers & { app: string }) | null {
  const h = d.g.http, f = d.g.ftp;
  if (h?.on && (port === 80 || (port === 443 && h.https))) return {
    app: port === 80 ? 'HTTP' : 'HTTPS',
    data: (c, s) => {
      const path = s.split(' ')[1] ?? '/', file = f?.files[path.slice(1)];
      const body = path === '/' ? h.page : file ? 'x'.repeat(file * 1024) : 'No existe esa página.';
      write(net, c, `HTTP/1.1 ${path === '/' || file ? '200 OK' : '404 Not Found'}\r\nContent-Length: ${body.length}\r\n\r\n${body}`);
    },
  };
  if (f?.on && port === 21) return { app: 'FTP', open: c => { c.data = {}; write(net, c, '220 Servidor FTP listo\n'); }, data: (c, s) => ftp(net, d, c, s) };
  const v = d.g.vty;
  if (SPEC[d.kind].ios && remote.open && ((port === 23 && !/^(ssh|none)$/.test(v?.tr ?? '')) || (port === 22 && d.g.rsa && !/^(telnet|none)$/.test(v?.tr ?? ''))))
    return { app: port === 23 ? 'Telnet' : 'SSH', open: c => remote.open!(net, d, c), data: (c, s) => c.data?.exec(s), close: c => c.data?.kill?.() };
  return null;
}
function ftp(net: Net, d: Dev, c: Conn, s: string) {
  const f = d.g.ftp!, [cmd, ...a] = s.trim().split(' '), arg = a.join(' '), say = (t: string) => write(net, c, t + '\n');
  if (cmd === 'USER') { c.data.u = arg; return say('331 Falta la contraseña'); }
  if (cmd === 'PASS') { c.data.ok = c.data.u === f.user && arg === f.pass; return say(c.data.ok ? '230 Sesión iniciada' : '530 Usuario o contraseña incorrectos'); }
  if (cmd === 'QUIT') { say('221 Adiós'); return close(net, c); }
  if (!c.data.ok) return say('530 Primero inicia sesión');
  if (cmd === 'LIST') return say('226 ' + (Object.entries(f.files).map(([n, k]) => `${n} (${k} KB)`).join(', ') || 'Sin archivos'));
  if (cmd === 'RETR') { const k = f.files[arg]; return k ? say(`226 ${arg} `.padEnd(k * 1024, '.') + ' fin') : say('550 No existe ' + arg); }
  if (cmd === 'STOR') { const [n, k] = arg.split('|'); f.files[n] = +k || 1; return say(`226 ${n} guardado`); }
  if (cmd === 'DELE') { if (!f.files[arg]) return say('550 No existe ' + arg); delete f.files[arg]; return say(`250 ${arg} borrado`); }
  say('502 Comando no disponible');
}
export type Web = { ok: true; status: string; body: string; bytes: number; ms: number; ip: string } | { ok: false; why: string; step: 'nombre' | 'conexión' | 'dirección'; tag?: number };
/** Pide una página: resuelve el nombre, abre TCP y espera la respuesta. */
export function fetchUrl(net: Net, d: Dev, url: string, cb: (r: Web) => void) {
  const m = /^(?:(https?):\/\/)?(\[[^\]]+\]|[^/:]+)(?::(\d+))?(\/.*)?$/.exec(url.trim());
  if (!m) return cb({ ok: false, why: 'La dirección no es válida.', step: 'dirección' });
  const host = m[2].replace(/[[\]]/g, ''), port = +(m[3] ?? (m[1] === 'https' ? 443 : 80)), t0 = net.t;
  resolve(net, d, host, r => {
    if (r.ip === null) return cb({ ok: false, step: 'nombre', tag: r.tag, why: r.why === 'noserver' ? 'Este equipo no tiene un servidor DNS configurado.' : r.why === 'none' ? `El servidor DNS ${r.server} no conoce «${host}».` : `El servidor DNS ${r.server} no responde.` });
    let s = '';
    const c = connect(net, d, r.ip, port, port === 443 ? 'HTTPS' : 'HTTP', {
      open: c => write(net, c, `GET ${m[4] ?? '/'} HTTP/1.1\r\nHost: ${host}\r\n\r\n`),
      // Como en HTTP/1.1, el cliente sabe cuánto esperar y cierra al completar la página.
      data: (c, x) => { s += x; const k = s.indexOf('\r\n\r\n'), n = /Content-Length: (\d+)/.exec(s); if (k >= 0 && n && s.length - k - 4 >= +n[1]) close(net, c); },
      close: () => { const [head, ...b] = s.split('\r\n\r\n'); cb({ ok: true, status: head.split('\r\n')[0], body: b.join('\r\n\r\n'), bytes: s.length, ms: net.t - t0, ip: r.ip! }); },
      fail: w => cb({ ok: false, step: 'conexión', tag: c.tag, why: w === 'refused' ? `${r.ip} rechazó la conexión: nada escucha en el puerto ${port}.` : w === 'noroute' ? `No hay camino hacia ${r.ip}.` : w === 'unreach' ? `Un equipo del camino avisó que ${r.ip} es inalcanzable o está prohibido.` : `${r.ip} no contestó en el puerto ${port}.` }),
    });
  });
}
