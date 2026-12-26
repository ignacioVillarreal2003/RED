import { canon, isLL, lenMask, macWin, maskLen, parseMac } from './addr';
import { Dev, Iface } from './model';
import type { Net } from './net';
import { a4, a6, has6, routes } from './ip';
import { discover, dnsOf, fetchUrl, release, resolve } from './services';
import { connect, write } from './tcp';
import { Term, cols } from './term';

const HELP: [string, string][] = [
  ['ipconfig [/all | /release | /renew | /displaydns | /flushdns]', 'Ver o renovar la configuración de red'], ['ping [-n veces] [-l bytes] [-f] destino', 'Probar si un destino responde. -f prohíbe fragmentar'],
  ['tracert [-d] [-h saltos] destino', 'Ver los saltos hasta un destino'], ['arp -a | -d | -s ip mac', 'Ver, borrar o fijar la tabla ARP'], ['netsh interface ipv6 show neighbors', 'Ver los vecinos IPv6. Con delete en lugar de show, los borra'], ['nslookup nombre [servidor]', 'Preguntar al DNS'], ['netstat [-a]', 'Ver las conexiones TCP. Con -a, también los puertos a la escucha'],
  ['route print', 'Ver la tabla de rutas del equipo'], ['curl dirección', 'Pedir una página web y medir la descarga'], ['ftp servidor', 'Abrir una sesión de archivos'], ['telnet servidor', 'Terminal remota sin cifrar'], ['ssh -l usuario servidor', 'Terminal remota cifrada'], ['cls', 'Limpiar la pantalla'],
];
/** Consola de PC, notebooks, servidores y demás equipos finales. */
export class Shell extends Term {
  get ps() { return 'C:\\>'; }
  protected exec(line: string) {
    const [cmd, ...a] = line.trim().split(/\s+/), c = cmd.toLowerCase();
    if (!cmd) return;
    const f = this.cmds[c === '?' ? 'help' : c];
    if (!f) return this.print(`"${cmd}" no se reconoce como un comando. Escribe help para ver los disponibles.`);
    f(a);
  }
  complete(line: string) { const o = Object.keys(this.cmds).filter(k => k.startsWith(line)); return o.length === 1 && line ? o[0] + ' ' : line; }
  opts(line: string) { return HELP.filter(h => h[0].startsWith(line.trim().split(' ')[0])).map(([word, help]) => ({ word, help })); }
  private cmds: Record<string, (a: string[]) => void> = {
    help: () => HELP.forEach(([c, h]) => this.print(`  ${c}\n      ${h}`)),
    cls: () => this.clear(),
    hostname: () => this.print(this.d.g.name),
    ipconfig: a => this.ipconfig(a[0]?.toLowerCase()),
    ping: a => {
      let n = 4, size = 32, df = false, h = '';
      for (let i = 0; i < a.length; i++) { const x = a[i].toLowerCase(); if (x === '-n') n = Math.min(100, Math.max(1, +a[++i] || 4)); else if (x === '-l') size = Math.min(65500, Math.max(0, +a[++i] || 0)); else if (x === '-f') df = true; else if (x === '-t') n = 100; else h = a[i]; }
      if (!h) return this.print('Falta el destino. Ejemplo: ping 192.168.1.1');
      this.name(h, ip => {
        this.print(`\nHaciendo ping a ${h}${h === ip ? '' : ` [${ip}]`} con ${size} bytes de datos:\n`);
        this.pings(ip, n, 1000, { size, df }, r => this.print(r.ok ? `Respuesta desde ${r.from}: bytes=${size} tiempo${r.ms < 1 ? '<1' : '=' + Math.round(r.ms)}ms TTL=${r.ttl}`
          : r.kind === 'timeout' ? 'Tiempo de espera agotado para esta solicitud.' : r.kind === 'noroute' ? 'PING: error en la transmisión. Error general: no hay una ruta o una dirección válida.'
          : r.kind === 'ttl' ? `Respuesta desde ${r.from}: TTL expirado en tránsito.` : r.kind === 'frag' ? 'Es necesario fragmentar el paquete, pero se especificó DF.' : `Respuesta desde ${r.from}: ${r.kind === 'net' ? 'red de destino inaccesible' : r.kind === 'admin' ? 'comunicación prohibida por una lista de acceso' : 'host de destino inaccesible'}.`), rs => {
          const ok = rs.filter(r => r.ok).map(r => r.ms), m = (v: number) => (v < 1 ? '<1' : Math.round(v)) + 'ms';
          this.print(`\nEstadísticas de ping para ${ip}:\n    Paquetes: enviados = ${rs.length}, recibidos = ${ok.length}, perdidos = ${rs.length - ok.length} (${Math.round((100 * (rs.length - ok.length)) / rs.length)}% perdidos)${ok.length ? `\n    Mínimo = ${m(Math.min(...ok))}, Máximo = ${m(Math.max(...ok))}, Media = ${m(ok.reduce((x, y) => x + y, 0) / ok.length)}` : ''}`);
        });
      });
    },
    tracert: a => {
      let h = '', max = 30; for (let i = 0; i < a.length; i++) { const o = a[i].toLowerCase(); if (o === '-h') max = Math.min(255, Math.max(1, +a[++i] || 30)); else if (o !== '-d') h = a[i]; }
      if (!h) return this.print('Falta el destino.');
      this.name(h, ip => { this.print(`\nTraza a ${h}${h === ip ? '' : ` [${ip}]`} sobre un máximo de ${max} saltos:\n`); this.trace(ip, false, (n, rs) => { const x = rs.find(r => r.from && r.kind !== 'timeout'); this.print(`${String(n).padStart(3)} ${rs.map(r => (r.kind === 'timeout' ? '   *   ' : ((r.ms < 1 ? '<1' : Math.round(r.ms)) + ' ms').padStart(7))).join(' ')}  ${x ? x.from + (['ttl', 'reply'].includes(x.kind) ? '' : ' informa: destino inaccesible') : rs[0].kind === 'noroute' ? 'No hay una ruta válida.' : 'Tiempo de espera agotado.'}`); }, () => this.print('\nTraza completa.'), max); });
    },
    arp: a => {
      const o = a[0]?.toLowerCase();
      if (o === '-d') { this.d.rt.arp.clear(); this.d.g.arp = undefined; this.fact('arp -d', true); return this.print('Tabla ARP borrada.'); }
      if (o === '-s') { const ip = canon(a[1] ?? ''), m = parseMac(a[2] ?? ''); if (!ip || !m) return this.print('Uso: arp -s dirección-ip dirección-mac'); (this.d.g.arp ??= {})[ip] = m; this.fact('arp -s', true); return; }
      if (o !== '-a') return this.print('Uso: arp -a | arp -d | arp -s ip mac');
      const rows = [...[...this.d.rt.arp].filter(([k]: any) => !k.includes(':')).map(([k, e]: any) => cols([24, 24], '  ' + k, macWin(e.mac), 'dinámico')), ...Object.entries(this.d.g.arp ?? {}).map(([k, m]) => cols([24, 24], '  ' + k, macWin(m), 'estático'))];
      this.fact('arp -a', rows.length > 0, rows.join('\n'));
      this.print(rows.length ? [cols([24, 24], '  Dirección de Internet', 'Dirección física', 'Tipo'), ...rows].join('\n') : 'No se encontraron entradas ARP.');
    },
    netsh: a => {
      const [c, v, o, n] = a.map(x => x.toLowerCase());
      if (!/^int/.test(c ?? '') || v !== 'ipv6' || !['show', 'delete'].includes(o) || !/^neigh/.test(n ?? '')) return this.print('Uso: netsh interface ipv6 show neighbors | netsh interface ipv6 delete neighbors');
      const l = [...this.d.rt.arp].filter(([k]: any) => k.includes(':')) as [string, { mac: string; t: number }][];
      if (o === 'delete') { l.forEach(([k]) => this.d.rt.arp.delete(k)); this.fact('netsh delete neighbors', true); return this.print('Aceptar.'); }
      const gw = this.d.ifs.map((i: any) => i.rt?.gw6).concat(this.d.g.gw6), w = [42, 20], rows = l.map(([k, e]) => { const ip = k.split('%')[0]; return cols(w, ip, macWin(e.mac), (this.net.t - e.t < 30000 ? 'Accesible' : 'Obsoleto') + (gw.includes(ip) ? ' (enrutador)' : '')); });
      this.fact('netsh show neighbors', rows.length > 0, rows.join('\n'));
      this.print(rows.length ? [cols(w, 'Dirección de Internet', 'Dirección física', 'Tipo'), ...rows].join('\n') : 'No se encontraron vecinos IPv6.');
    },
    nslookup: ([h, s]) => {
      if (!h) return this.print('Uso: nslookup nombre [servidor]');
      const srv = s ?? dnsOf(this.d); this.print(`Servidor: ${srv ?? 'sin configurar'}\n`); const tok = this.begin();
      resolve(this.net, this.d, h, r => { if (this.run !== tok) return; this.print(r.ip !== null ? `Nombre:    ${h}\nDirección: ${r.ip}` : r.why === 'none' ? `*** ${srv} no encuentra ${h}: dominio inexistente` : r.why === 'timeout' ? `*** El servidor ${srv} no responde` : '*** No hay servidor DNS configurado'); this.fact('nslookup ' + h, r.ip !== null); this.end(); }, { server: s, fresh: true });
    },
    netstat: a => { const all = /^-[a-z]*a/i.test(a[0] ?? ''), g = this.d.g, L: [string, number, unknown][] = [['TCP', 21, g.ftp?.on], ['TCP', 80, g.http?.on], ['TCP', 443, g.http?.on && g.http.https], ['UDP', 53, g.dnsd?.on], ['UDP', 67, g.dhcpd], ['UDP', 68, this.d.ifs.some(i => i.dhcp)]]; const o = [cols([8, 26, 26], '  Proto', 'Dirección local', 'Dirección remota', 'Estado'), ...this.d.rt.conns.map((c: any) => cols([8, 26, 26], '  TCP', `${c.la}:${c.lp}`, `${c.ra}:${c.rp}`, c.st)), ...(all ? L.filter(x => x[2]).map(([p, n]) => cols([8, 26, 26], '  ' + p, '0.0.0.0:' + n, p === 'TCP' ? '0.0.0.0:0' : '*:*', p === 'TCP' ? 'LISTENING' : '')) : [])].join('\n'); this.fact(all ? 'netstat -a' : 'netstat', true, o); this.print(o); },
    route: () => { this.fact('route print', true); this.print([cols([20, 18, 18], 'Destino de red', 'Máscara', 'Puerta de enlace', 'Interfaz'), ...routes(this.d).filter(r => r.src !== 'L').map(r => cols([20, 18, 18], r.net, r.v === 4 ? lenMask(r.len) : '/' + r.len, r.via ?? 'En vínculo', r.ifn ?? ''))].join('\n')); },
    curl: ([u]) => { if (!u) return this.print('Uso: curl http://servidor/'); const tok = this.begin(); fetchUrl(this.net, this.d, u, r => { if (this.run !== tok) return; this.print(r.ok ? `${r.status}\n${r.body.length > 600 ? `[${r.bytes} bytes de datos]` : r.body}\n\n${r.bytes} bytes en ${r.ms.toFixed(1)} ms (${Math.round((r.bytes * 8) / Math.max(r.ms, .01))} kbps)` : 'curl: ' + r.why); this.fact('curl ' + u, r.ok); this.end(); }); },
    telnet: ([h]) => (h ? this.remoteTo(h, 23) : this.print('Uso: telnet servidor')),
    ssh: ([o, u, h]) => { if (o !== '-l' || !h) return this.print('Uso: ssh -l usuario servidor'); this.ask = { q: 'Password: ', hide: true, cb: p => this.remoteTo(h, 22, { user: u, pass: p }) }; },
    ftp: ([h]) => (h ? this.ftp(h) : this.print('Uso: ftp servidor')),
  };
  private name(h: string, cb: (ip: string) => void) {
    const tok = this.begin();
    resolve(this.net, this.d, h, r => { if (this.run !== tok) return; if (r.ip !== null) { this.busy = false; cb(r.ip); if (!this.busy) this.end(); } else { this.print(`No se pudo encontrar el host ${h}. ${r.why === 'noserver' ? 'No hay un servidor DNS configurado.' : r.why === 'timeout' ? 'El servidor DNS no responde.' : 'El servidor DNS no lo conoce.'}`); this.fact('ping ' + h, false); this.end(); } });
  }
  private ipconfig(o?: string) {
    const ifs = this.d.ifs, dh = ifs.filter(i => i.dhcp);
    if (o === '/flushdns') { this.d.rt.dns.clear(); return this.print('Se vació la memoria de nombres.'); }
    if (o === '/displaydns') return this.print([...this.d.rt.dns].map(([n, r]: any) => `  ${n}  →  ${r.ip}`).join('\n') || 'No hay nombres guardados.');
    if (o === '/release' || o === '/renew') {
      if (!dh.length) return this.print('Ninguna interfaz usa DHCP.');
      dh.forEach(i => release(this.net, this.d, i));
      if (o === '/release') { this.fact('ipconfig /release', true); return this.print('Dirección liberada.'); }
      const up = dh.filter(i => i.rt!.up); if (!up.length) return this.print('El medio está desconectado.');
      const tok = this.begin(), t0 = this.net.t; up.forEach(i => discover(this.net, this.d, i));
      const wait = () => { if (this.run !== tok) return; if (up.some(i => i.rt!.ip)) { this.fact('ipconfig /renew', !up[0].rt!.ip!.startsWith('169.254')); this.show(false); this.end(); } else if (this.net.t - t0 > 20000) { this.print('No respondió ningún servidor DHCP.'); this.end(); } else this.net.at(100, wait); }; wait(); return;
    }
    if (o && o !== '/all') return this.print('Opciones: /all, /release, /renew, /displaydns, /flushdns');
    this.fact(o ? 'ipconfig /all' : 'ipconfig', true); void ifs; this.show(!!o);
  }
  private show(all: boolean) {
    const row = (k: string, v: string) => this.print(`   ${k.padEnd(34, ' .').slice(0, 34)}: ${v}`);
    for (const i of this.d.ifs) {
      this.print(`\nAdaptador ${i.n}:\n`);
      if (all) row('Dirección física', macWin(i.mac)), row('DHCP habilitado', i.dhcp ? 'sí' : 'no');
      if (!i.rt!.up) { row('Estado', 'medio desconectado' + (i.rt!.why && i.rt!.why !== 'Sin cable.' ? '. ' + i.rt!.why : '')); continue; }
      if (has6(i)) for (const x of a6(i)) row(isLL(x.a) ? 'Vínculo local IPv6' : 'Dirección IPv6', x.a);
      const a = a4(i); row(a?.a.startsWith('169.254') && i.dhcp ? 'IPv4 de autoconfiguración' : 'Dirección IPv4', a?.a ?? 'sin configurar'); if (a) row('Máscara de subred', lenMask(a.len));
      row('Puerta de enlace', [i.auto6 ? i.rt!.gw6 : this.d.g.gw6, i.dhcp ? i.rt!.gw : this.d.g.gw].filter(Boolean).join('  ') || 'sin configurar');
      if (all) row('Servidores DNS', dnsOf(this.d) ?? 'sin configurar'), i.dhcp && row('Servidor DHCP', (i.rt as any).srv ?? 'ninguno');
      if (i.rt!.dup) this.print(`   ¡Conflicto! Otro equipo (${macWin(i.rt!.dup)}) usa la misma dirección IP.`);
    }
  }
  private ftp(h: string) {
    this.name(h, ip => {
      const tok = this.begin(); this.print(`Conectado a ${ip}.`); let st = 0, user = '';
      const back = (q: string, hide: boolean, cb: (s: string) => void) => { this.busy = false; this.ask = { q, hide, cb: s => { this.busy = true; cb(s.trim()); } }; this.changed(); };
      const menu = () => back('ftp> ', false, s => {
        const [c, a, k] = s.split(/\s+/), m: Record<string, string> = { ls: 'LIST', dir: 'LIST', get: 'RETR ' + a, put: `STOR ${a}|${k ?? 1}`, delete: 'DELE ' + a, quit: 'QUIT', bye: 'QUIT' };
        if (!s) return menu(); if (!m[c]) { this.print('Órdenes: ls, get archivo, put archivo [KB], delete archivo, quit'); return menu(); }
        this.t0 = this.net.t; this.op = s; write(this.net, conn, m[c]);
      });
      let acc = '';
      const conn = connect(this.net, this.d, ip, 21, 'FTP', {
        data: (_, s) => {
          if (this.run !== tok) return; acc += s; if (!acc.endsWith('\n')) return; const r = acc.trim(); acc = '';
          this.print(r.length > 300 ? `226 Transferencia completa: ${r.length} bytes en ${(this.net.t - this.t0).toFixed(0)} ms` : r);
          if (st === 0) back('Usuario: ', false, u => { user = u; st = 1; write(this.net, conn, 'USER ' + user); });
          else if (st === 1) back('Contraseña: ', true, p => { st = 2; write(this.net, conn, 'PASS ' + p); });
          else if (st === 2) { if (r.startsWith('530')) { st = 0; back('Usuario: ', false, u => { st = 1; write(this.net, conn, 'USER ' + u); }); } else { st = 3; this.fact('ftp ' + h, true); menu(); } }
          else { this.fact('ftp> ' + this.op, /^2/.test(r)); if (!r.startsWith('221')) menu(); }
        },
        close: () => { if (this.run === tok) { this.ask = undefined; this.print('Conexión cerrada.'); this.end(); } },
        fail: w => { if (this.run === tok) { this.ask = undefined; this.print(w === 'refused' ? 'El servidor rechazó la conexión: FTP no está activo.' : 'El servidor no responde.'); this.fact('ftp ' + h, false); this.end(); } },
      });
    });
  }
  private t0 = 0; private op = '';
}
/** Configura un equipo final a partir de un texto breve. Devuelve los errores. */
export function setHost(net: Net, d: Dev, text: string, refresh = true): string[] {
  const bad: string[] = [], g = d.g; let i: Iface = d.ifs[0];
  for (const l of text.split('\n').map(x => x.trim()).filter(Boolean)) {
    const [k, ...a] = l.split(/\s+/), rest = l.slice(k.length).trim();
    const off = () => { i.dhcp = undefined; };
    switch (k) {
      case 'if': { const x = d.ifs.find(z => z.n === a[0]); if (x) i = x; else bad.push(l); break; }
      case 'ip': { if (a[0] === 'dhcp') { i.dhcp = true; i.ip = i.len = undefined; break; } if (a[0] === 'none') { off(); i.ip = i.len = undefined; break; } const [x, n] = a[0].split('/'), ip = canon(x), len = n ? +n : maskLen(a[1] ?? ''); if (!ip || !(len >= 0)) { bad.push(l); break; } off(); i.ip = ip; i.len = len; break; }
      case 'gw': g.gw = a[0] === 'none' ? undefined : a[0]; break;
      case 'dns': g.dns = a[0] === 'none' ? undefined : a[0]; break;
      case 'ip6': if (a[0] === 'auto') { i.auto6 = true; i.ip6 = undefined; } else { const [x, n] = a[0].split('/'); const c = canon(x); if (!c || !+n) bad.push(l); else { i.auto6 = false; i.v6 = true; i.ip6 = [{ a: c, len: +n }]; } } break;
      case 'gw6': g.gw6 = canon(a[0]) ?? undefined; break;
      case 'wifi': { const w = d.ifs.find(z => z.t === 'wlan')!; w.wifi = { ...w.wifi!, ssid: a[0] === 'none' ? '' : a[0], pass: a[1] ?? '', ...(a[2] ? { ch: +a[2] } : {}) }; break; }
      case 'nic': i.on = a[0] === 'on'; break;
      case 'speed': i.speed = a[0] === 'auto' ? undefined : +a[0]; break;
      case 'duplex': i.duplex = a[0] === 'auto' ? undefined : (a[0] as any); break;
      case 'web': g.http = { ...g.http!, on: a[0] !== 'off', page: a[0] === 'off' ? g.http?.page ?? '' : rest }; break;
      case 'https': g.http = { ...g.http!, https: a[0] !== 'off' }; break;
      case 'ftp': if (a[0] === 'off') g.ftp!.on = false; else g.ftp = { ...g.ftp!, on: true, ...(a[0] ? { user: a[0], pass: a[1] ?? '' } : {}) }; break;
      case 'file': (g.ftp ??= { on: false, user: 'cisco', pass: 'cisco', files: {} }).files[a[0]] = +a[1] || 1; break;
      case 'dnsd': g.dnsd = { ...(g.dnsd ?? { recs: [] }), on: a[0] !== 'off', recs: g.dnsd?.recs ?? [], fwd: a[1] ?? g.dnsd?.fwd }; break;
      case 'rec': g.dnsd!.recs = [...g.dnsd!.recs.filter(r => r.n !== a[0] || r.t !== a[1]), { n: a[0], t: a[1] as any, v: a[2] }]; break;
      case 'norec': g.dnsd!.recs = g.dnsd!.recs.filter(r => r.n !== a[0]); break;
      case 'dhcpd': g.dhcpd = a[0] !== 'off'; break;
      case 'pool': { const [name, from, max, gw, dns] = a, [x, n] = from.split('/'); g.pools = [...(g.pools ?? []).filter(p => p.name !== name), { name, from: x, len: +(n ?? 24), max: +max, gw: gw === '-' ? undefined : gw, dns: dns === '-' ? undefined : dns }]; break; }
      case 'lan': { const v = d.ifs.find(z => z.n === 'Vlan1')!, [x, n] = a[0].split('/'); v.ip = x; v.len = +(n ?? 24); break; }
      case 'forward': g.natStatic = [...(g.natStatic ?? []).filter(s => s.igp !== +a[1] || s.p !== a[0]), { p: a[0], ig: 'Internet', igp: +a[1], il: a[2], ilp: +(a[3] ?? a[1]) }]; break;
      case 'arp': { const x = canon(a[0] ?? ''), m = parseMac(a[1] ?? ''); if (!x || !m) bad.push(l); else (g.arp ??= {})[x] = m; break; }
      case 'noforward': g.natStatic = (g.natStatic ?? []).filter(s => s.igp !== +a[0]); break;
      default: bad.push(l);
    }
  }
  if (refresh) net.refresh();
  return bad;
}
