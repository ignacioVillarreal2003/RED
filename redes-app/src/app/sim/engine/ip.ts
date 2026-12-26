import { FF, bcast, eui64, inNet, is6, isLL, isMc, linkLocal, macIos, mcMac, netOf, solicited, wildMatch, hostProblem } from './addr';
import { Acl, Dev, Frame, Iface, L4, Pkt, SPEC, icmpName, short } from './model';
import type { Net } from './net';
import { tcpIn } from './tcp';
import { udpIn } from './services';
import { ospfIn } from './routing';

/** Capa 3: ARP, NDP, enrutamiento, ICMP, fragmentación, listas de acceso y NAT. */

export interface Route { v: 4 | 6; net: string; len: number; via?: string; ifn?: string; src: 'C' | 'L' | 'S' | 'R' | 'O' | 'D'; ad: number; m: number }
export interface NatEntry { p: string; il: string; ilp: number; ig: string; igp: number; og: string; ogp: number; t: number; fixed?: boolean }
export const newRt = () => ({ mac: new Map(), arp: new Map<string, { mac: string; ifn: string; t: number }>(), pend: new Map<string, { pk: Pkt[]; n: number }>(), nat: [] as NatEntry[], leases: new Map(), rip: new Map(), lsdb: new Map(), nbr: new Map(), ospfR: [] as Route[], conns: [], wait: new Map<number, (kind: string, p: Pkt) => void>(), frag: new Map(), dns: new Map(), udp: new Map(), stp: new Map(), seq: 1 });

export const a4 = (i: Iface): { a: string; len: number } | null => (i.dhcp ? (i.rt?.ip ? { a: i.rt.ip, len: i.rt.len! } : null) : i.ip ? { a: i.ip, len: i.len! } : null);
export const has6 = (i: Iface) => !!(i.v6 || i.ip6?.length || i.auto6);
export const ll = (i: Iface) => i.ll ?? linkLocal(i.mac);
export const a6 = (i: Iface) => (has6(i) ? [{ a: ll(i), len: 64 }, ...(i.ip6 ?? []), ...(i.auto6 ? i.rt?.slaac ?? [] : [])] : []);
export const owns = (d: Dev, a: string) => a.startsWith('127.') || a === '::1' ? d.ifs[0] : d.ifs.find(i => i.rt?.up && (is6(a) ? a6(i).some(x => x.a === a) : a4(i)?.a === a));
export const routes4 = (d: Dev) => !!SPEC[d.kind].l3 && !!d.g.routing;

export function routes(d: Dev): Route[] {
  const o: Route[] = [];
  for (const i of d.ifs) if (i.rt?.up) {
    const a = a4(i);
    if (a) o.push({ v: 4, net: netOf(a.a, a.len), len: a.len, ifn: i.n, src: 'C', ad: 0, m: 0 }, { v: 4, net: a.a, len: 32, ifn: i.n, src: 'L', ad: 0, m: 0 });
    for (const x of a6(i)) if (!isLL(x.a)) o.push({ v: 6, net: netOf(x.a, x.len), len: x.len, ifn: i.n, src: 'C', ad: 0, m: 0 }, { v: 6, net: x.a, len: 128, ifn: i.n, src: 'L', ad: 0, m: 0 });
    if (i.dhcp && i.rt.gw) o.push({ v: 4, net: '0.0.0.0', len: 0, via: i.rt.gw, src: 'S', ad: 254, m: 0 });
    if (i.auto6 && i.rt.gw6) o.push({ v: 6, net: '::', len: 0, via: i.rt.gw6, ifn: i.n, src: 'S', ad: 254, m: 0 });
  }
  const st: Route[] = [];
  if (!routes4(d) && d.g.gw && !d.ifs.some(i => i.dhcp)) st.push({ v: 4, net: '0.0.0.0', len: 0, via: d.g.gw, src: 'S', ad: 1, m: 0 });
  if (d.g.gw6) st.push({ v: 6, net: '::', len: 0, via: d.g.gw6, src: 'S', ad: 1, m: 0, ...(isLL(d.g.gw6) ? { ifn: d.ifs.find(i => i.rt?.up && has6(i))?.n } : {}) });
  if (routes4(d) || d.g.routing6) for (const s of d.g.statics ?? []) st.push({ v: is6(s.net) ? 6 : 4, net: s.net, len: s.len, via: s.via, ifn: s.ifn, src: 'S', ad: s.ad, m: 0 });
  // Una ruta estática vale mientras su próximo salto sea alcanzable.
  for (let more = true, left = st; more;) {
    more = false;
    left = left.filter(s => {
      const ok = s.ifn ? d.ifs.some(i => i.n === s.ifn && i.rt?.up) : o.some(r => r.src !== 'L' && r.len > 0 && r.v === s.v && inNet(s.via!, r.net, r.len));
      if (ok) { o.push(s); more = true; }
      return !ok;
    });
  }
  if (routes4(d)) { for (const r of d.rt.rip.values()) if (r.m < 16) o.push({ v: 4, net: r.net, len: r.len, via: r.via, ifn: r.ifn, src: 'R', ad: 120, m: r.m }); o.push(...d.rt.ospfR); }
  const best = new Map<string, Route>();
  for (const r of o) { const k = `${r.src === 'L' ? 'L' : ''}${r.net}/${r.len}`, b = best.get(k); if (!b || r.ad < b.ad || (r.ad === b.ad && r.m < b.m)) best.set(k, r); }
  return [...best.values()];
}
export function lookup(d: Dev, dst: string, rs = routes(d), depth = 0): { i: Iface; nh: string; r: Route } | null {
  let b: Route | undefined;
  for (const r of rs) if (r.src !== 'L' && inNet(dst, r.net, r.len) && (!b || r.len > b.len)) b = r;
  if (!b || depth > 5) return null;
  if (b.ifn) return { i: d.ifs.find(i => i.n === b!.ifn)!, nh: b.via ?? dst, r: b };
  const n = lookup(d, b.via!, rs.filter(r => r !== b), depth + 1);
  return n && { i: n.i, nh: n.nh, r: b };
}
export const routeText = (r: Route) => `${r.net}/${r.len}${r.via ? ` por ${r.via}` : ''}${r.ifn ? ` (${short(r.ifn)})` : ''}`;

// ---------- Origen ----------
const HDR = { 4: 20, 6: 40 };
export function mk(net: Net, src: string, dst: string, b: L4, len: number, o: Partial<Pkt> = {}): Pkt {
  const v = is6(dst) ? 6 : 4;
  return { v, src, dst, ttl: v === 6 ? 64 : 128, id: net.id() % 65536, size: HDR[v] + len, b, tag: net.id(), ...o };
}
const gwOf = (d: Dev) => (d.ifs.some(i => i.dhcp) ? d.ifs.map(i => i.rt?.gw).find(Boolean) : d.g.gw);
/** Envía un paquete creado por este equipo. Devuelve false si ni siquiera pudo salir. */
export function send(net: Net, d: Dev, dst: string, b: L4, len: number, o: Partial<Pkt> & { ifn?: string } = {}): boolean {
  const { ifn, ...po } = o, p = mk(net, po.src ?? '', dst, b, len, { ttl: SPEC[d.kind].ios ? 255 : is6(dst) ? 64 : 128, ...po });
  let ok = false;
  net.local(d, { src: '', dst: '', ip: p, size: p.size, tag: p.tag }, () => {
    // Una fe80 es propia solo en su enlace: el vecino de otra interfaz puede tener la misma.
    const self = ifn && isLL(dst) ? d.ifs.find(x => x.n === ifn && a6(x).some(z => z.a === dst)) : owns(d, dst);
    if (!p.src && self) { p.src = dst; }
    if (self) { ok = true; net.at(.02, () => net.local(d, { src: '', dst: '', ip: p, size: p.size, tag: p.tag }, () => deliver(net, d, self, p))); return; }
    let i: Iface | undefined, nh = dst;
    if (ifn) { i = d.ifs.find(x => x.n === ifn); }
    else if (isLL(dst)) i = d.ifs.find(x => x.rt!.up && has6(x));
    else {
      const r = lookup(d, dst);
      if (!r) {
        const up = d.ifs.filter(x => x.rt!.up);
        const none = p.v === 4 ? !up.some(a4) : !up.some(x => a6(x).some(z => !isLL(z.a)));
        return net.note(!up.length ? `${d.g.name} no tiene ninguna interfaz activa. ${d.ifs.find(x => x.rt!.why && x.rt!.why !== 'Sin cable.')?.rt!.why ?? 'Sin cable.'}` : none ? `${d.g.name} no tiene dirección ${p.v === 4 ? 'IP' : 'IPv6'}.` : routes4(d) ? `No hay ninguna ruta hacia ${dst}.` : gwOf(d) ? `${dst} está en otra red, pero la puerta de enlace ${gwOf(d)} no está en la red de ${d.g.name}. No puede usarla.` : `${dst} está en otra red y ${d.g.name} no tiene puerta de enlace.`, true);
      }
      i = r.i; nh = r.nh;
      if (!SPEC[d.kind].l3) net.note(nh === dst ? `${dst} está en su misma red: lo entrega directamente.` : `${dst} está en otra red: lo manda a la puerta de enlace ${nh}.`);
    }
    if (!i?.rt!.up) return net.note(`La interfaz de salida no está activa. ${i?.rt!.why ?? ''}`, true);
    // Los sistemas operativos no dejan usar la dirección de la red ni la de difusión.
    const own = p.v === 4 ? a4(i) : null, inval = own && hostProblem(own.a, own.len); if (inval) return net.note(inval, true);
    if (!p.src) p.src = p.v === 4 ? a4(i)?.a ?? '0.0.0.0' : (isLL(dst) || dst.startsWith('ff02') ? ll(i) : a6(i).find(x => !isLL(x.a))?.a ?? d.ifs.flatMap(a6).find(x => !isLL(x.a))?.a ?? ll(i));
    ok = true; out(net, d, i, nh, p);
  });
  return ok;
}

/** Clave de la tabla de vecinos. Una dirección fe80 puede repetirse en otro enlace, así que lleva la interfaz. */
const nkey = (ip: string, i: Iface) => (isLL(ip) ? `${ip}%${i.n}` : ip);

/** Entrega un paquete a la interfaz: ACL de salida, MTU y resolución de la dirección física. */
export function out(net: Net, d: Dev, i: Iface, nh: string, p: Pkt, transit = false) {
  if (transit && i.aclOut && !permit(net, d, i.aclOut, p, `salida de ${short(i.n)}`)) return error(net, d, p, 'unreach', 'admin');
  const mtu = i.mtu ?? 1500;
  if (p.size > mtu) {
    if (p.df || p.v === 6) { net.note(`Mide ${p.size} bytes, ${short(i.n)} admite ${mtu} y no se puede fragmentar.`, true); return error(net, d, p, 'unreach', 'frag', mtu); }
    const max = Math.floor((mtu - 20) / 8) * 8, data = p.size - 20;
    net.note(`Mide ${p.size} bytes y ${short(i.n)} admite ${mtu}: lo divide en ${Math.ceil(data / max)} fragmentos.`);
    for (let o = 0; o < data; o += max) resolve(net, d, i, nh, { ...p, off: (p.off ?? 0) + o, mf: p.mf || o + max < data, size: 20 + Math.min(max, data - o) });
    return;
  }
  resolve(net, d, i, nh, p);
}
const frame = (i: Iface, dst: string, p: Pkt): Frame => ({ src: i.mac, dst, ip: p, size: Math.max(64, p.size + 18), tag: p.tag });
function resolve(net: Net, d: Dev, i: Iface, nh: string, p: Pkt) {
  if (i.t === 'ser') return net.emit(d, i, { src: '', dst: '', ip: p, size: p.size + 8, tag: p.tag });
  const a = a4(i);
  if (nh === '255.255.255.255' || (a && p.v === 4 && a.len < 31 && nh === bcast(a.a, a.len))) return net.emit(d, i, frame(i, FF, p));
  if (isMc(nh)) return net.emit(d, i, frame(i, mcMac(nh), p));
  const key = nkey(nh, i), fixed = d.g.arp?.[nh], e = d.rt.arp.get(key);
  if (fixed || (e && net.t - e.t < 14400000 && e.ifn === i.n)) return net.emit(d, i, frame(i, fixed ?? e.mac, p));
  const w = d.rt.pend.get(key);
  net.note(`No conoce la MAC de ${nh}. ${p.v === 4 ? 'Pregunta con ARP' : 'Pregunta con NDP'}${SPEC[d.kind].ios && SPEC[d.kind].l3 ? ' y descarta este paquete, como hace un router' : ' y espera'}.`);
  const keep = !(SPEC[d.kind].ios && SPEC[d.kind].l3);
  if (w) { if (keep) w.pk.push(p); return; }
  d.rt.pend.set(key, { pk: keep ? [p] : [], n: 0 });
  const ask = () => {
    const q = d.rt.pend.get(key); if (!q) return;
    if (!i.rt!.up || q.n++ >= 3) {
      d.rt.pend.delete(key);
      net.local(d, { src: '', dst: '', ip: p, size: p.size, tag: p.tag }, () => {
        net.note(`Nadie respondió por ${nh}. No puede entregar el paquete.`, true);
        const all = q.pk.length ? q.pk : [p]; for (const x of all) if (!owns(d, x.src)) error(net, d, x, 'unreach', 'host'); else d.rt.wait.get((x.b as any).id)?.('nohost', x);
      });
      return;
    }
    if (p.v === 4) net.emit(d, i, { src: i.mac, dst: FF, arp: { op: 1, smac: i.mac, sip: a?.a ?? '0.0.0.0', tmac: '000000000000', tip: nh }, size: 64, tag: p.tag });
    else net.emit(d, i, frame(i, mcMac(solicited(nh)), mk(net, a6(i).find(x => !isLL(x.a) && !isLL(nh))?.a ?? ll(i), solicited(nh), { k: 'icmp', type: 'ns', target: nh, mac: i.mac }, 32, { ttl: 255, tag: p.tag })));
    net.at(1000, ask);
  };
  ask();
}
function learned(net: Net, d: Dev, ipa: string, mac: string, i: Iface, always = false) {
  const key = nkey(ipa, i), w = d.rt.pend.get(key);
  if (always || w || d.rt.arp.has(key)) d.rt.arp.set(key, { mac, ifn: i.n, t: net.t });
  if (w) { d.rt.pend.delete(key); if (w.pk.length) net.note('Ya tiene la MAC: envía lo que estaba esperando.'); for (const p of w.pk) net.emit(d, i, frame(i, mac, p)); }
}
export function arpIn(net: Net, d: Dev, i: Iface, f: Frame) {
  const q = f.arp!, me = a4(i);
  if (me && q.sip === me.a && q.smac !== i.mac) { i.rt!.dup = q.smac; net.note(`Conflicto: ${q.sip} también la usa ${macIos(q.smac)}.`, true); if (q.op === 1 && q.tip === q.sip) net.emit(d, i, reply(i, q, f.tag)); return; }
  const mine = me?.a === q.tip || (q.op === 1 && natOwns(d, i, q.tip));
  if (q.op === 1) {
    if (!mine) { if (q.sip === q.tip) learned(net, d, q.sip, q.smac, i); return net.note(`Preguntan por ${q.tip}. No es su dirección, no contesta.`); }
    learned(net, d, q.sip, q.smac, i, q.sip !== '0.0.0.0');
    net.note(`Preguntan por ${q.tip}, que es suya. Responde con su MAC y anota la de ${q.sip}.`);
    net.emit(d, i, reply(i, q, f.tag));
  } else { net.note(`Anota: ${q.sip} está en ${macIos(q.smac)}.`); learned(net, d, q.sip, q.smac, i, true); }
}
const reply = (i: Iface, q: { sip: string; tip: string; smac: string }, tag: number): Frame => ({ src: i.mac, dst: q.smac, arp: { op: 2, smac: i.mac, sip: q.tip, tmac: q.smac, tip: q.sip }, size: 64, tag });

/** Reacciona a interfaces que cambian: anuncia la dirección propia y olvida vecinos. */
export function changed(net: Net, d: Dev, was: Map<Iface, boolean>) {
  for (const i of d.ifs) {
    const r = i.rt!;
    if (was.get(i) && !r.up) { for (const [k, e] of d.rt.arp) if (e.ifn === i.n) d.rt.arp.delete(k); r.seen = undefined; r.dup = undefined; r.slaac = undefined; r.gw6 = undefined; }
    if (r.up) announce(net, d, i);
    if (!i.auto6) { r.slaac = undefined; r.gw6 = undefined; }
    if (r.up && i.auto6 && !r.slaac) { r.slaac = []; net.at(5, () => { if (r.up) send(net, d, 'ff02::2', { k: 'icmp', type: 'rs', mac: i.mac }, 16, { ifn: i.n, ttl: 255 }); }); }
  }
}
export function announce(net: Net, d: Dev, i: Iface) {
  const a = a4(i);
  if (!a || i.t === 'ser' || i.t === 'loop' || i.rt!.seen === a.a) { if (!a) i.rt!.seen = undefined; return; }
  i.rt!.seen = a.a; i.rt!.dup = undefined;
  net.at(1, () => { if (i.rt!.up && a4(i)?.a === a.a) net.emit(d, i, { src: i.mac, dst: FF, arp: { op: 1, smac: i.mac, sip: a.a, tmac: '000000000000', tip: a.a }, size: 64, tag: net.id() }); });
}

// ---------- Llegada ----------
export function ipIn(net: Net, d: Dev, i: Iface, p: Pkt, f: Frame) {
  if (i.aclIn && !permit(net, d, i.aclIn, p, `entrada de ${short(i.n)}`)) return error(net, d, p, 'unreach', 'admin', undefined, i);
  if (i.nat === 'outside') p = natBack(net, d, p);
  const a = a4(i), bc = p.dst === '255.255.255.255' || (a && p.v === 4 && a.len < 31 && p.dst === bcast(a.a, a.len));
  if (bc || isMc(p.dst)) { if (isMc(p.dst) && !joined(d, i, p.dst)) return net.note('No pertenece a ese grupo. Lo ignora.'); return whole(net, d, i, p, f); }
  if (owns(d, p.dst)) return whole(net, d, i, p, f);
  const can = p.v === 4 ? routes4(d) : !!SPEC[d.kind].l3 && !!d.g.routing6;
  if (!can) return net.note(SPEC[d.kind].l3 ? `${d.g.name} no enruta ${p.v === 6 ? 'IPv6: falta ipv6 unicast-routing' : 'IPv4: falta ip routing'}. Lo descarta.` : `El paquete es para ${p.dst}, no para este equipo. Lo descarta.`, true);
  if (isLL(p.dst) || isLL(p.src)) return net.note('Las direcciones de enlace local no salen de su red.', true);
  if (p.ttl <= 1) { net.note('El TTL llegó a 0. Lo descarta y avisa al origen.', true); return error(net, d, p, 'ttl'); }
  const r = lookup(d, p.dst);
  if (!r) { net.note(`No hay ninguna ruta hacia ${p.dst}. Lo descarta y avisa al origen.`, true); return error(net, d, p, 'unreach', 'net'); }
  net.note(`Ruta elegida: ${routeText(r.r)}. Baja el TTL a ${p.ttl - 1}.`);
  p = { ...p, ttl: p.ttl - 1 };
  if (i.nat === 'inside' && r.i.nat === 'outside') { const q = natOut(net, d, p, r.i); if (!q) return; p = q; }
  out(net, d, r.i, r.nh, p, true);
}
const joined = (d: Dev, i: Iface, g: string) => g === '224.0.0.9' ? !!d.g.rip : g === '224.0.0.5' ? !!d.g.ospf : g === 'ff02::1' ? has6(i) : g === 'ff02::2' ? !!d.g.routing6 : a6(i).some(x => solicited(x.a) === g);
/** Reúne los fragmentos antes de entregar. */
function whole(net: Net, d: Dev, i: Iface, p: Pkt, f: Frame) {
  if (p.mf || p.off) {
    const k = p.src + p.id, l: Pkt[] = d.rt.frag.get(k) ?? [];
    l.push(p); d.rt.frag.set(k, l);
    const last = l.find(x => !x.mf), got = l.reduce((s, x) => s + x.size - 20, 0);
    if (!last || got < last.off! + last.size - 20) return net.note(`Guarda el fragmento que empieza en ${p.off ?? 0} y espera los demás.`);
    d.rt.frag.delete(k); net.note(`Llegaron los ${l.length} fragmentos: arma el paquete completo.`);
    p = { ...p, off: undefined, mf: undefined, size: got + 20 };
  }
  deliver(net, d, i, p, f);
}
function deliver(net: Net, d: Dev, i: Iface, p: Pkt, f?: Frame) {
  const b = p.b;
  if (b.k === 'icmp') return icmpIn(net, d, i, p, f);
  if (b.k === 'udp') { if (!udpIn(net, d, i, p) && !isMc(p.dst) && p.dst !== '255.255.255.255') { net.note(`No hay ningún programa en el puerto UDP ${b.dp}.`, b.dp < 33434); error(net, d, p, 'unreach', 'port'); } return; }
  if (b.k === 'tcp') return tcpIn(net, d, p);
  if (b.k === 'ospf') ospfIn(net, d, i, p);
}
function icmpIn(net: Net, d: Dev, i: Iface, p: Pkt, f?: Frame) {
  const b = p.b as Extract<L4, { k: 'icmp' }>;
  if (b.type === 'echo') { net.note('Es un ping para este equipo. Responde.'); send(net, d, p.src, { ...b, type: 'reply' }, p.size - HDR[p.v], { src: isMc(p.dst) ? undefined : p.dst, tag: p.tag, ...(isLL(p.src) ? { ifn: i.n } : {}) }); return; }
  if (b.type === 'reply') { net.note('Llegó la respuesta al ping.'); d.rt.wait.get(b.id)?.('reply', p); return; }
  if (b.type === 'ttl' || b.type === 'unreach') { const o = b.orig!.b as any; net.note(`Aviso de ${p.src}: ${icmpName(b.type).toLowerCase()}.`); d.rt.wait.get(o.id ?? o.sp)?.(b.type === 'ttl' ? 'ttl' : b.code!, p); if (o.k === 'tcp') d.rt.conns.find((c: any) => c.lp === o.sp)?.icmp?.(b.code ?? 'ttl'); return; }
  if (b.type === 'ns') {
    if (!a6(i).some(x => x.a === b.target)) return;
    d.rt.arp.set(nkey(p.src, i), { mac: b.mac!, ifn: i.n, t: net.t });
    net.note(`Preguntan por ${b.target}, que es suya. Responde con su MAC.`);
    send(net, d, p.src, { k: 'icmp', type: 'na', target: b.target, mac: i.mac }, 32, { src: b.target, ifn: i.n, ttl: 255, tag: p.tag });
  } else if (b.type === 'na') { net.note(`Anota: ${b.target} está en ${macIos(b.mac!)}.`); learned(net, d, b.target!, b.mac!, i, true); }
  else if (b.type === 'rs') { if (d.g.routing6 && has6(i)) { net.note('Un equipo busca router. Anuncia su prefijo.'); ra(net, d, i); } }
  else if (b.type === 'ra' && i.auto6) {
    i.rt!.gw6 = p.src; d.rt.arp.set(nkey(p.src, i), { mac: b.mac!, ifn: i.n, t: net.t });
    i.rt!.slaac = b.pre!.filter(x => x.len === 64).map(x => ({ a: eui64(x.a, i.mac), len: 64 }));
    net.note(i.rt!.slaac.length ? `Arma su dirección con el prefijo anunciado: ${i.rt!.slaac[0].a}.` : 'El router no anunció ningún prefijo /64.');
  }
}
export function ra(net: Net, d: Dev, i: Iface) {
  send(net, d, 'ff02::1', { k: 'icmp', type: 'ra', mac: i.mac, pre: (i.ip6 ?? []).map(x => ({ a: netOf(x.a, x.len), len: x.len })) }, 56, { src: ll(i), ifn: i.n, ttl: 255 });
}
function error(net: Net, d: Dev, p: Pkt, type: 'ttl' | 'unreach', code?: string, mtu?: number, via?: Iface) {
  const b = p.b;
  if ((b.k === 'icmp' && b.type !== 'echo' && b.type !== 'reply') || isMc(p.dst) || p.off || !p.src || p.src === '0.0.0.0' || p.dst === '255.255.255.255') return;
  if (owns(d, p.src)) { d.rt.wait.get((b as any).id ?? (b as any).sp)?.(code ?? type, { ...p, b: { k: 'icmp', type, code, orig: p, mtu } }); return; }
  const drop = net.cur?.drop, last = net.drops.get(p.tag);
  send(net, d, p.src, { k: 'icmp', type, code, orig: p, mtu }, 36, { tag: p.tag, ...(via && a4(via) && p.v === 4 ? { src: a4(via)!.a } : {}) });
  if (net.cur && drop) net.cur.drop = true;
  if (last) net.drops.set(p.tag, last);
}

// ---------- Listas de acceso ----------
const cmp = (op: string | undefined, v: number[] | undefined, x: number) => !op || (op === 'eq' ? v!.includes(x) : op === 'neq' ? x !== v![0] : op === 'gt' ? x > v![0] : op === 'lt' ? x < v![0] : x >= v![0] && x <= v![1]);
export function aclMatch(a: Acl, p: Pkt): number {
  return a.rules.findIndex(r => {
    if (!wildMatch(p.src, r.src, r.sw)) return false;
    if (!a.ext) return true;
    const b = p.b as any;
    if (!wildMatch(p.dst, r.dst, r.dw) || (r.p !== 'ip' && r.p !== b.k)) return false;
    if (b.k === 'icmp') return !r.icmp || (r.icmp === 'echo' ? b.type === 'echo' : r.icmp === 'echo-reply' ? b.type === 'reply' : true);
    return (!r.est || /ACK|RST/.test(b.fl)) && cmp(r.sop, r.sp, b.sp) && cmp(r.dop, r.dp, b.dp);
  });
}
function permit(net: Net, d: Dev, name: string, p: Pkt, where: string): boolean {
  const a = d.g.acls?.[name];
  if (!a || !a.rules.length || p.v === 6) return true;
  const k = aclMatch(a, p), r = a.rules[k];
  if (r) (d.rt.hits ??= new Map()).set(name + k, (d.rt.hits.get(name + k) ?? 0) + 1);
  if (r?.act === 'permit') { net.note(`Lista ${name} en la ${where}: permitido por la regla ${(k + 1) * 10}.`); return true; }
  net.note(`Lista ${name} en la ${where}: ${r ? `la regla ${(k + 1) * 10} lo niega` : 'ninguna regla lo permite, así que se niega'}.`, true);
  return false;
}

// ---------- NAT ----------
const ports = (b: any): [number, number] => (b.k === 'icmp' ? [b.id, b.id] : [b.sp, b.dp]);
const withSrc = (p: Pkt, a: string, port: number): Pkt => ({ ...p, src: a, b: p.b.k === 'icmp' ? { ...p.b, id: port } : ({ ...p.b, sp: port } as L4) });
const withDst = (p: Pkt, a: string, port: number): Pkt => ({ ...p, dst: a, b: p.b.k === 'icmp' ? { ...p.b, id: port } : ({ ...p.b, dp: port } as L4) });
const glob = (d: Dev, ig: string) => (/^\d/.test(ig) ? ig : (x => (x ? a4(x)?.a : undefined))(d.ifs.find(i => i.n === ig)) ?? '');
function natOwns(d: Dev, i: Iface, a: string) {
  if (i.nat !== 'outside') return false;
  return !!d.g.natStatic?.some(s => s.ig === a) || !!d.g.natOver?.some(o => { const r = o.pool && d.g.natPools?.[o.pool]; return r && inRange(a, r); });
}
const val = (a: string) => a.split('.').reduce((s, x) => s * 256 + +x, 0);
const inRange = (a: string, r: [string, string]) => val(a) >= val(r[0]) && val(a) <= val(r[1]);
function natOut(net: Net, d: Dev, p: Pkt, o: Iface): Pkt | null {
  const b = p.b as any;
  if (p.v === 6 || b.k === 'ospf' || (b.k === 'icmp' && !['echo', 'reply'].includes(b.type))) return p;
  const [ilp, ogp] = ports(b), tab: NatEntry[] = d.rt.nat;
  const st = d.g.natStatic?.find(s => s.il === p.src && (!s.p || (s.p === b.k && s.ilp === ilp)));
  let e = tab.find(x => x.p === b.k && x.il === p.src && x.ilp === ilp && (!x.fixed || (x.og === p.dst && x.ogp === ogp)));
  if (e) { e.t = net.t; }
  else if (st) { e = { p: b.k, il: p.src, ilp, ig: glob(d, st.ig), igp: st.igp ?? ilp, og: p.dst, ogp, t: net.t, fixed: true }; tab.push(e); }
  else {
    const rule = d.g.natOver?.find(x => { const a = d.g.acls?.[x.acl]; return a && a.rules[aclMatch(a, p)]?.act === 'permit'; });
    if (!rule) { net.note('NAT: ninguna regla traduce este origen. Sale con su dirección original.'); return p; }
    const pool = rule.pool ? d.g.natPools?.[rule.pool] : undefined;
    let ig = rule.ifn ? glob(d, rule.ifn) : pool?.[0] ?? '';
    if (pool && !rule.over) {
      const used = tab.find(x => x.il === p.src)?.ig;
      if (used) ig = used; else { ig = ''; for (let v = val(pool[0]); v <= val(pool[1]); v++) { const a = [24, 16, 8, 0].map(s => Math.floor(v / 2 ** s) % 256).join('.'); if (!tab.some(x => x.ig === a)) { ig = a; break; } } }
      if (!ig) { net.note('NAT: no quedan direcciones libres en el grupo.', true); return null; }
    }
    if (!ig) { net.note(`NAT: ${o.n} no tiene una dirección pública para prestar.`, true); return null; }
    let igp = ilp; while (tab.some(x => x.p === b.k && x.ig === ig && x.igp === igp)) igp = igp < 1024 ? igp + 1024 : igp + 1;
    e = { p: b.k, il: p.src, ilp, ig, igp, og: p.dst, ogp, t: net.t }; tab.push(e);
    if (tab.length > 400) tab.splice(0, 100);
  }
  net.note(`NAT: ${p.src}:${ilp} sale como ${e.ig}:${e.igp}.`);
  return withSrc(p, e.ig, e.igp);
}
function natBack(net: Net, d: Dev, p: Pkt): Pkt {
  const b = p.b as any;
  if (p.v === 6 || b.k === 'ospf') return p;
  if (b.k === 'icmp' && b.orig) {
    const [sp] = ports(b.orig.b), e = d.rt.nat.find((x: NatEntry) => x.p === b.orig.b.k && x.ig === p.dst && x.igp === sp);
    return e ? { ...p, dst: e.il, b: { ...b, orig: withSrc(b.orig, e.il, e.ilp) } } : p;
  }
  const [ogp, igp] = ports(b);
  const e = d.rt.nat.find((x: NatEntry) => x.p === b.k && x.ig === p.dst && x.igp === igp);
  const st = d.g.natStatic?.find(s => glob(d, s.ig) === p.dst && (!s.p || (s.p === b.k && s.igp === igp)));
  const to = e ? { a: e.il, p: e.ilp } : st ? { a: st.il, p: st.ilp ?? igp } : null;
  if (!to) return p;
  if (!e && st) d.rt.nat.push({ p: b.k, il: to.a, ilp: to.p, ig: p.dst, igp, og: p.src, ogp, t: net.t, fixed: true });
  net.note(`NAT: lo que llega a ${p.dst}:${igp} es para ${to.a}:${to.p}.`);
  return withDst(p, to.a, to.p);
}

// ---------- Herramientas de prueba ----------
export interface PingRes { ok: boolean; kind: string; from?: string; ms: number; ttl?: number; tag: number; mtu?: number }
/** Envía un eco real y avisa cuando vuelve, cuando un equipo informa un error o cuando vence el plazo. */
export function probe(net: Net, d: Dev, dst: string, o: { size?: number; ttl?: number; df?: boolean; wait?: number; udp?: boolean; src?: string }, cb: (r: PingRes) => void) {
  const id = o.udp ? 33434 + (net.id() % 1000) : net.id() % 60000, tag = net.id(), t0 = net.t, key = o.udp ? 49152 + (id % 10000) : id;
  let done = false;
  const end = (r: Omit<PingRes, 'ms' | 'tag'>) => { if (done) return; done = true; d.rt.wait.delete(key); cb({ ...r, ms: net.t - t0, tag }); };
  d.rt.wait.set(key, (kind: string, p: Pkt) => end({ ok: kind === 'reply', kind, from: p.src, ttl: p.ttl, mtu: (p.b as any).mtu }));
  const sz = o.size ?? 32;
  const b: L4 = o.udp ? { k: 'udp', sp: key, dp: id, app: 'UDP', d: {}, len: sz } : { k: 'icmp', type: 'echo', id, seq: 1 };
  if (!send(net, d, dst, b, 8 + sz, { tag, ...(o.ttl ? { ttl: o.ttl } : {}), ...(o.df ? { df: true } : {}), ...(o.src ? { src: o.src } : {}) })) { net.at(1, () => end({ ok: false, kind: 'noroute' })); return; }
  net.at(o.wait ?? 2000, () => end({ ok: false, kind: 'timeout' }));
}
