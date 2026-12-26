import { bcast, canon, eui64, inNet, isLL, maskLen, netOf, num, vlanSet, vlanStr } from './addr';
import { Dev, Iface, Line, Pool, PortSec, Rule, SPEC, newDev } from './model';
import type { Net } from './net';
import { a4, newRt, probe } from './ip';
import { Conn, close, write } from './tcp';
import { remote, resolve } from './services';
import { dec7, hash, ifaceCfg, runCfg } from './config';
import { Cmd, compile, ifName, options, parse } from './grammar';
import { Term } from './term';
import * as show from './show';

type Mode = 'user' | 'priv' | 'conf' | 'if' | 'vlan' | 'line' | 'rip' | 'ospf' | 'dhcp' | 'acl';
const SUF: Record<Mode, string> = { user: '>', priv: '#', conf: '(config)#', if: '(config-if)#', vlan: '(config-vlan)#', line: '(config-line)#', rip: '(config-router)#', ospf: '(config-router)#', dhcp: '(dhcp-config)#', acl: '' };

/** Terminal de routers y switches. Cambia la configuración real del equipo; la red reacciona sola. */
export class Cli extends Term {
  mode: Mode = 'user';
  ifs: Iface[] = []; vl = 0; ln: Line = {}; pool!: Pool; acl = '';
  conn?: Conn;
  /** Carga por lotes: no recalcula la red con cada línea ni pide confirmaciones. */
  batch = false;
  last = '';
  failed = false;
  private cap: string[] | null = null;

  get ps() {
    const n = this.d.g.name;
    if (this.mode === 'acl') return `${n}(config-${this.d.g.acls![this.acl]?.ext ? 'ext' : 'std'}-nacl)#`;
    if (this.mode === 'if') return `${n}(config-${this.ifs.length > 1 ? 'if-range' : this.ifs[0].t === 'sub' ? 'subif' : 'if'})#`;
    return n + SUF[this.mode];
  }
  override print(s = '') { if (this.cap) this.cap.push(...s.split('\n')); else super.print(s); }
  err(s: string) { this.failed = true; this.print(s); }
  get i() { return this.ifs[0]; }
  each(f: (i: Iface) => void) { this.ifs.forEach(f); }

  exec(line: string) {
    this.failed = false; this.last = '';
    const t = line.trim();
    if (!t || t[0] === '!') return;
    if (t.endsWith('?')) { this.help(line.slice(0, line.lastIndexOf('?'))); return; }
    const pipe = /^(sh\w* .*?)\s*\|\s*(include|section|begin|exclude)\s+(.+)$/i.exec(t.replace(/^do\s+/i, ''));
    if (pipe) {
      this.cap = []; this.go(pipe[1], line, true); const l = this.cap; this.cap = null;
      const re = new RegExp(pipe[3].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), m = pipe[2].toLowerCase();
      if (m === 'section') { let on = false; for (const x of l) { if (!x.startsWith(' ')) on = re.test(x); if (on) this.print(x); } }
      else { const k = m === 'begin' ? l.findIndex(x => re.test(x)) : -1; l.filter((x, j) => (m === 'include' ? re.test(x) : m === 'exclude' ? !re.test(x) : k >= 0 && j >= k)).forEach(x => this.print(x)); }
      return;
    }
    this.go(t, line);
  }
  private go(t: string, raw: string, priv = false) {
    const conf = !['user', 'priv'].includes(this.mode), viaDo = /^do\s+/i.exec(t);
    if (conf && (viaDo || priv)) return this.apply(PRIV, t.replace(/^do\s+/i, ''), raw, false);
    if (UNSUP.test(t) && this.mode !== 'user') { this.err('% Este simulador no incluye esa función. Consulta «Alcance» para ver qué está implementado.'); return; }
    if (conf && this.mode !== 'conf') {
      const r = parse(TREE[this.mode]!, t, this as Cli);
      if (r.ok || r.why !== 'invalid') return this.apply(TREE[this.mode]!, t, raw, true);
      const g = parse(CONF, t, this as Cli);
      if (!g.ok && g.at <= r.at) return this.apply(TREE[this.mode]!, t, raw, true);
      const was = this.mode; this.mode = 'conf'; this.apply(CONF, t, raw, true); if (this.failed) this.mode = was; return;
    }
    this.apply(TREE[this.mode]!, t, raw, conf);
  }
  private apply(tree: any, t: string, raw: string, conf: boolean) {
    const r = parse(tree, t, this as Cli);
    if (!r.ok) {
      if (r.why === 'incomplete') return this.err('% Incomplete command.');
      if (r.why === 'ambiguous') return this.err(`% Ambiguous command:  "${t}"`);
      const off = raw.indexOf(t); return this.err(' '.repeat(this.batch ? 0 : this.ps.length + Math.max(0, off) + r.at) + "^\n% Invalid input detected at '^' marker.");
    }
    this.last = r.text;
    const before = conf && !this.batch ? new Map(this.d.ifs.map(i => [i, show.status(i).join()])) : null;
    r.run(this, r.args, r.no);
    if (!conf) { if (!this.busy) this.fact(r.text, !this.failed); return; }
    if (this.batch) return;
    this.net.refresh(); if (!this.failed) this.fact(r.text, true);
    for (const i of this.d.ifs) { const b = before!.get(i), a = show.status(i); if (b && b !== a.join()) { const [s, p] = b.split(','); if (s !== a[0]) this.print(`%LINK-5-CHANGED: Interface ${i.n}, changed state to ${a[0]}`); if (p !== a[1]) this.print(`%LINEPROTO-5-UPDOWN: Line protocol on Interface ${i.n}, changed state to ${a[1]}`); } }
  }
  /** Ayuda contextual: lo que muestra IOS al escribir «?». */
  help(line: string) {
    const l = this.opts(line);
    if (!l.length) this.print('% Unrecognized command');
    else for (const o of l) this.print('  ' + o.word.padEnd(22) + o.help);
  }
  opts(line: string) {
    const conf = !['user', 'priv'].includes(this.mode);
    if (conf && /^\s*do\s/i.test(line)) return options(PRIV, line.replace(/^\s*do\s/i, ''), this as Cli, HELP);
    const own = options(TREE[this.mode]!, line, this as Cli, HELP);
    return own.length || !conf ? own : options(CONF, line, this as Cli, HELP);
  }
  complete(line: string): string {
    const m = /^(.*?)(\S+)$/.exec(line); if (!m) return line;
    const o = this.opts(line).filter(x => /^[a-z]/.test(x.word) && x.word !== 'LINE'); return o.length === 1 ? m[1] + o[0].word + ' ' : line;
  }
  login(then: () => void, l: Line | undefined, remoteS: boolean) {
    if (!l?.login && !remoteS) return then();
    if (l?.login === 'no') return then();
    if (l?.login === 'local') return this.question('Username: ', false, u => this.question('Password: ', true, p => { if (u && this.d.g.users?.[u] === hash(p)) then(); else { this.print('% Login invalid'); this.login(then, l, remoteS); } }));
    if (!l?.pass) { this.print(remoteS ? '\nPassword required, but none set' : ''); return remoteS ? this.kill() : then(); }
    let n = 0; const go = () => this.question('Password: ', true, p => { if (p === l.pass) then(); else if (++n > 2) { this.print('% Bad passwords'); this.kill(); } else go(); }); go();
  }
  question(q: string, hide: boolean, cb: (s: string) => void) { if (this.batch) return cb(''); this.ask = { q, hide, cb }; if (this.conn) this.idle(); }
  resolveName(h: string, cb: (ip: string) => void) {
    const lit = canon(h); if (lit) return cb(lit);
    if (this.d.g.lookup === false) return this.err(`Translating "${h}"\n% Unrecognized host or address, or protocol not running.`);
    this.print(`Translating "${h}"...domain server (${this.d.g.nameServer ?? '255.255.255.255'})`);
    const tok = this.begin();
    resolve(this.net, this.d, h, r => { if (this.run !== tok) return; if (r.ip !== null) { this.busy = false; cb(r.ip); if (!this.busy) this.end(); } else { this.print('% Unrecognized host or address, or protocol not running.'); this.end(); } });
  }
  runPing(ip: string, n: number, o: Parameters<typeof probe>[3]) {
    this.pings(ip, n, 2, o, r => this.write(r.ok ? '!' : ['timeout', 'nohost', 'noroute'].includes(r.kind) ? '.' : r.kind === 'frag' ? 'M' : 'U'), rs => {
      const ok = rs.filter(r => r.ok).map(r => Math.max(1, Math.round(r.ms))), av = Math.round(ok.reduce((a, b) => a + b, 0) / (ok.length || 1));
      this.print(`\nSuccess rate is ${Math.floor((100 * ok.length) / n)} percent (${ok.length}/${n})${ok.length ? `, round-trip min/avg/max = ${Math.min(...ok)}/${av}/${Math.max(...ok)} ms` : ''}`);
    });
  }
  tr(ip: string) {
    this.print(`Type escape sequence to abort.\nTracing the route to ${ip}\n`);
    this.trace(ip, true, (n, rs) => { const f = rs.find(r => r.from && r.kind !== 'timeout')?.from; this.print(`${String(n).padStart(3)}   ${f ? f + '  ' : ''}${rs.map(r => (r.kind === 'timeout' ? '*' : r.kind === 'ttl' || r.kind === 'port' ? Math.max(1, Math.round(r.ms)) + ' msec' : r.kind === 'admin' ? '!A' : '!H')).join('  ')}`); }, () => {});
  }
  dial(h: string, port: number, l?: { user: string; pass: string }) { this.remoteTo(h, port, l); }
  kill() { if (this.conn) { const c = this.conn; this.conn = undefined; close(this.net, c); } else { this.mode = 'user'; this.start(); } }
  /** Mensaje de entrada y pedido de clave de la consola. */
  start() { if (this.d.g.banner) this.print(this.d.g.banner); if (this.d.g.con?.login) this.login(() => {}, this.d.g.con, false); }
  protected override idle() { super.idle(); if (this.conn && !this.busy) write(this.net, this.conn, this.prompt); }
  subnetClash(i: Iface, ip: string, len: number) { const o = this.d.ifs.find(x => x !== i && a4(x) && !(x.t === 'loop' && i.t === 'loop' && len === 32) && (inNet(ip, a4(x)!.a, a4(x)!.len) || inNet(a4(x)!.a, ip, len))); return o; }
}

// ---------- Órdenes de consulta y prueba ----------
const save = (c: Cli) => { c.d.startup = JSON.parse(JSON.stringify({ g: c.d.g, ifs: c.d.ifs }, (k, v) => (k === 'rt' ? undefined : v))); };
export function reboot(net: Net, d: Dev) {
  const f = newDev(d.kind, d.id, d.g.name, 0, 0, 0), s = d.startup ? JSON.parse(JSON.stringify(d.startup)) : { g: { ...f.g, name: SPEC[d.kind].label.split(' ')[0] }, ifs: f.ifs.map((i, k) => ({ ...i, mac: d.ifs[k]?.mac ?? i.mac })) };
  if (!d.startup && SPEC[d.kind].host) s.g = d.g;
  if (SPEC[d.kind].ios) { d.g = s.g; if (!d.startup) d.g.name = d.g.name === 'Router' || d.g.name === 'Switch' ? uniq(net, d, d.g.name) : d.g.name; for (const i of s.ifs) i.broken = d.ifs.find(o => o.n === i.n)?.broken; d.ifs = s.ifs; }
  for (const i of d.ifs) i.rt = undefined;
  d.rt = newRt(); net.refresh();
}
const uniq = (net: Net, d: Dev, n: string) => { let k = 0, x = n; while ([...net.devs.values()].some(o => o !== d && o.g.name === x)) x = n + ++k; return x; };
function ping(c: Cli, host: string, opt = '') {
  const w = opt.toLowerCase().split(/\s+/), g = (k: string) => { const i = w.findIndex(x => x && k.startsWith(x)); return i >= 0 ? w[i + 1] : undefined; };
  const n = Math.min(100, +(g('repeat') ?? 5) || 5), size = +(g('size') ?? 100) || 100, src = g('source'), df = w.some(x => x.length > 1 && 'df-bit'.startsWith(x));
  const s = src ? canon(src) ?? a4(c.d.ifs.find(i => i.n === ifName(src)) ?? ({} as Iface))?.a : undefined;
  if (src && !s) return c.err('% Invalid source');
  c.resolveName(host, ip => {
    c.print(`\nType escape sequence to abort.\nSending ${n}, ${size}-byte ICMP Echos to ${ip}, timeout is 2 seconds:`);
    c.runPing(ip, n, { size: size - 28, df, src: s });
  });
}
const sw = (c: Cli) => !!SPEC[c.d.kind].sw, l3 = (c: Cli) => !!SPEC[c.d.kind].l3;
const ifOr = (c: Cli, n: string): Iface | null => { const i = c.net.ifn(c.d, n); if (!i) c.err('% Invalid interface'); return i ?? null; };
const SHOW: Cmd<Cli>[] = [
  ['show version', c => c.print(`${SPEC[c.d.kind].label}, simulador de «Redes, desde el bit»\nLa terminal se inspira en Cisco IOS. No es software de Cisco.\n${c.d.g.name} uptime is ${Math.floor(c.net.t / 60000)} minutes\n${c.d.ifs.filter(i => ['eth', 'ser'].includes(i.t)).length} interfaces físicas`)],
  ['show flash:', c => c.print(`Directory of flash:/\n\n    1  -rw-   ${SPEC[c.d.kind].sw ? '  26214400' : ' 480247808'}   sistema-${c.d.kind}.bin\n\nLa configuración guardada no está aquí: se ve con show startup-config.`)],
  ['show history', c => c.print(c.history.map(x => '  ' + x).join('\n'))],
  ['show ip interface brief', c => c.print(show.ipBrief(c.d))],
  ['show ip interface', c => c.d.ifs.filter(i => !i.sw).forEach(i => c.print(show.ipIf(c.d, i)))],
  ['show ip interface <if>', (c, [n]) => { const i = ifOr(c, n); if (i) c.print(show.ipIf(c.d, i)); }],
  ['show ipv6 interface brief', c => c.print(show.ip6Brief(c.d))],
  ['show ipv6 interface <if>', (c, [n]) => { const i = ifOr(c, n); if (i) c.print(show.ip6If(i)); }],
  ['show interfaces', c => c.print(c.d.ifs.map(i => show.iface(c.net, c.d, i)).join('\n'))],
  ['show interfaces status', c => c.print(show.swStatus(c.d)), sw],
  ['show interfaces trunk', c => c.print(show.trunks(c.d)), sw],
  ['show interfaces <if>', (c, [n]) => { const i = ifOr(c, n); if (i) c.print(show.iface(c.net, c.d, i)); }],
  ['show interfaces <if> switchport', (c, [n]) => { const i = ifOr(c, n); if (i?.sw) c.print(show.switchport(c.d, i)); }, sw],
  ['show vlan', c => c.print(show.vlanBrief(c.d)), sw], ['show vlan brief', c => c.print(show.vlanBrief(c.d)), sw],
  ['show mac address-table', c => c.print(show.macTable(c.net, c.d)), sw], ['show mac-address-table', c => c.print(show.macTable(c.net, c.d)), sw],
  ['show spanning-tree', c => c.print(show.stp(c.net, c.d)), sw],
  ['show port-security', c => c.print(show.portSec(c.d)), sw], ['show port-security interface <if>', (c, [n]) => { const i = ifOr(c, n); if (i) c.print(show.portSec(c.d, i)); }, sw],
  ['show arp', c => c.print(show.arp(c.net, c.d))], ['show ip arp', c => c.print(show.arp(c.net, c.d))],
  ['show ip route', c => c.print(l3(c) && c.d.g.routing ? show.route4(c.net, c.d) : `Default gateway is ${c.d.g.gw ?? 'not set'}`)],
  ['show ip route (connected|static|rip|ospf)', (c, [k]) => c.print(show.route4(c.net, c.d, k)), l3],
  ['show ipv6 route', c => c.print(show.route6(c.d)), l3], ['show ipv6 neighbors', c => c.print(show.nd(c.net, c.d))],
  ['show ip protocols', c => c.print(show.protocols(c.net, c.d)), l3],
  ['show ip ospf neighbor', c => c.print(show.ospfNbr(c.net, c.d)), l3], ['show ip ospf interface', c => c.print(show.ospfIf(c.d)), l3], ['show ip ospf database', c => c.print(show.ospfDb(c.d)), l3],
  ['show ip dhcp binding', c => c.print(show.dhcpBind(c.net, c.d))], ['show ip dhcp pool', c => c.print(show.dhcpPool(c.d))],
  ['show ip nat translations', c => c.print(show.nat(c.d)), l3],
  ['show access-lists', c => c.print(show.acls(c.d))], ['show access-lists <word>', (c, [n]) => c.print(show.acls(c.d, n))], ['show ip access-lists', c => c.print(show.acls(c.d))],
  ['show cdp neighbors', c => c.print(show.cdp(c.net, c.d))],
];
const TEST: Cmd<Cli>[] = [
  ['ping <word>', (c, [h]) => ping(c, h)], ['ping <word> <line>', (c, [h, o]) => ping(c, h, o)],
  ['traceroute <word>', (c, [h]) => c.resolveName(h, ip => c.tr(ip))],
  ['telnet <word>', (c, [h]) => c.dial(h, 23)],
  ['ssh -l <word> <word>', (c, [u, h]) => c.question('Password: ', true, p => c.dial(h, 22, { user: u, pass: p }))],
];
const out = (c: Cli) => { if (c.conn) c.kill(); else { c.mode = 'user'; c.start(); } };

const USER = compile<Cli>([
  ...SHOW, ...TEST,
  ['enable', c => { const g = c.d.g, need = g.secret || g.enPass; if (!need) { if (c.conn) return c.err('% No password set'); c.mode = 'priv'; return; } let n = 0; const go = () => c.question('Password: ', true, p => { if (g.secret ? hash(p) === g.secret : p === g.enPass) c.mode = 'priv'; else if (++n > 2) c.print('% Bad secrets'); else go(); }); go(); }],
  ['exit', out], ['logout', out],
]);
const PRIV = compile<Cli>([
  ...SHOW, ...TEST,
  ['show running-config', c => c.print(`Building configuration...\n\nCurrent configuration:\n!\n${runCfg(c.d)}`)],
  ['show running-config interface <if>', (c, [n]) => { const i = ifOr(c, n); if (i) c.print(['interface ' + i.n, ...ifaceCfg(c.d, i), 'end'].join('\n')); }],
  ['show startup-config', c => c.print(c.d.startup ? runCfg({ ...c.d, ...c.d.startup } as Dev) : 'startup-config is not present')],
  ['configure terminal', c => { c.mode = 'conf'; c.print('Enter configuration commands, one per line.  End with CNTL/Z.'); }],
  ['copy running-config startup-config', c => c.question('Destination filename [startup-config]? ', false, () => { save(c); c.print('Building configuration...\n[OK]'); })],
  ['copy startup-config running-config', c => { if (!c.d.startup) return c.err('%% Non-volatile configuration memory is not present'); reboot(c.net, c.d); c.print('[OK]'); }],
  ['write', c => { save(c); c.print('Building configuration...\n[OK]'); }], ['write memory', c => { save(c); c.print('Building configuration...\n[OK]'); }],
  ['erase startup-config', c => c.question('Erasing the nvram filesystem will remove all configuration files! Continue? [confirm]', false, s => { if (/^n/i.test(s)) return; c.d.startup = undefined; c.print('[OK]\nErase of nvram: complete'); })],
  ['reload', c => c.question('Proceed with reload? [confirm]', false, s => { if (/^n/i.test(s)) return; reboot(c.net, c.d); c.mode = 'user'; c.print(`\nPrueba de encendido (POST): correcta\nCargando el sistema desde la flash ${'#'.repeat(24)} [OK]\n${c.d.startup ? 'Leyendo startup-config de la NVRAM [OK]\nEl equipo se reinició con la configuración guardada.' : 'La NVRAM está vacía. El equipo se reinició con los valores de fábrica.'}`); c.start(); })],
  ['clear arp-cache', c => { for (const k of [...c.d.rt.arp.keys()]) if (!k.includes(':')) c.d.rt.arp.delete(k); }], ['clear ipv6 neighbors', c => { for (const k of [...c.d.rt.arp.keys()]) if (k.includes(':')) c.d.rt.arp.delete(k); }, l3], ['clear mac address-table dynamic', c => c.d.rt.mac.clear(), sw],
  ['clear ip nat translation <word>', c => { c.d.rt.nat = []; }, l3], ['clear ip dhcp binding <word>', (c, [a]) => { if (a === '*') c.d.rt.leases.clear(); else c.d.rt.leases.delete(a); }],
  ['disable', c => { c.mode = 'user'; }], ['exit', out], ['logout', out],
]);

// ---------- Configuración global ----------
export const PORT: Record<string, number> = { www: 80, http: 80, domain: 53, ftp: 21, telnet: 23, ssh: 22, smtp: 25, bootps: 67, bootpc: 68, https: 443 };
export function parseRule(act: 'permit' | 'deny', text: string, ext: boolean): Rule | string {
  const w = text.trim().split(/\s+/).map(x => x.toLowerCase()); if (w[w.length - 1] === 'log') w.pop();
  const bad = "% Invalid input detected at '^' marker.", p = ext ? w.shift()! : 'ip';
  if (!['ip', 'tcp', 'udp', 'icmp', 'ospf'].includes(p)) return bad;
  const addr = (): [string, string] | null => {
    const x = w.shift(); if (!x) return null;
    if (x === 'any') return ['0.0.0.0', '255.255.255.255'];
    if (x === 'host') { const a = canon(w.shift() ?? ''); return a ? [a, '0.0.0.0'] : null; }
    const a = canon(x); if (!a) return null; const m = w[0] && canon(w[0]);
    if (m) { w.shift(); return [a, m]; } return ext ? null : [a, '0.0.0.0'];
  };
  const oper = (): [string, number[]] | null | undefined => {
    if (!['eq', 'gt', 'lt', 'neq', 'range'].includes(w[0])) return undefined;
    if (p !== 'tcp' && p !== 'udp') return null; const o = w.shift()!, l: number[] = [];
    while (w.length && (PORT[w[0]] || /^\d+$/.test(w[0])) && l.length < (o === 'range' ? 2 : o === 'eq' ? 8 : 1)) l.push(PORT[w[0]] ?? +w[0]), w.shift();
    return l.length === 0 || (o === 'range' && l.length < 2) ? null : [o, l];
  };
  const s = addr(); if (!s) return w.length ? bad : '% Incomplete command.';
  const r: Rule = { act, p, src: s[0], sw: s[1], dst: '0.0.0.0', dw: '255.255.255.255' };
  if (ext) {
    const so = oper(); if (so === null) return bad; if (so) [r.sop, r.sp] = so;
    const d = addr(); if (!d) return w.length ? bad : '% Incomplete command.'; [r.dst, r.dw] = d;
    const o = oper(); if (o === null) return bad; if (o) [r.dop, r.dp] = o;
    if (p === 'icmp' && ['echo', 'echo-reply'].includes(w[0])) r.icmp = w.shift();
    if (p === 'tcp' && w[0] === 'established') { r.est = true; w.shift(); }
  }
  return w.length ? bad : r;
}
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
function addRule(c: Cli, n: string, ext: boolean, act: 'permit' | 'deny', text: string, seq?: number) {
  const r = parseRule(act, text, ext); if (typeof r === 'string') return c.err(r);
  const a = ((c.d.g.acls ??= {})[n] ??= { ext, rules: [] }); if (a.rules.some(x => same(x, r))) return;
  if (seq === undefined) a.rules.push(r); else a.rules.splice(a.rules.filter((_, k) => (k + 1) * 10 < seq).length, 0, r);
}
function enterIf(c: Cli, n: string): Iface | null {
  let i = c.net.ifn(c.d, n); if (i) return i;
  const m = /^([A-Za-z]+)([\d/]+)(?:\.(\d+))?$/.exec(n)!, mac = c.d.ifs[0].mac;
  if (m[1] === 'Loopback') i = { n, t: 'loop', mac, on: true };
  else if (m[1] === 'Vlan' && sw(c)) i = { n, t: 'svi', mac: mac.slice(0, 10) + 'c8', on: true, vlan: +m[2] };
  else if (m[3] && c.d.kind === 'router') { const p = c.net.ifn(c.d, m[1] + m[2]); if (p?.t === 'eth') i = { n, t: 'sub', mac: p.mac, on: true }; }
  if (!i) { c.err('%Invalid interface type and number'); return null; }
  if (i.t === 'sub') { let k = c.d.ifs.findIndex(x => x.n === n.split('.')[0]) + 1; while (c.d.ifs[k]?.t === 'sub' && c.d.ifs[k].n.startsWith(n.split('.')[0] + '.') && +c.d.ifs[k].n.split('.')[1] < +m[3]) k++; c.d.ifs.splice(k, 0, i); } else c.d.ifs.push(i);
  c.net.refresh(); return i;
}
function addStatic(c: Cli, no: boolean, net: string, len: number, x: { via?: string; ifn?: string }, ad = 1) {
  const l = (c.d.g.statics ??= []), hit = (r: any) => r.net === net && r.len === len && (x.via || x.ifn ? r.via === x.via && r.ifn === x.ifn : true);
  if (no) { if (!l.some(hit)) return c.err('%No matching route to delete'); c.d.g.statics = l.filter(r => !hit(r)); return; }
  if (x.via && c.d.ifs.some(i => a4(i)?.a === x.via)) return c.err('%Invalid next hop address (it\'s this router)');
  c.d.g.statics = [...l.filter(r => !hit(r)), { net, len, ...x, ad }];
}
const route = (c: Cli, no: boolean, n: string, m: string, x: { via?: string; ifn?: string }, ad?: number) => { const len = maskLen(m); if (len < 0 || netOf(n, len) !== n) return c.err('%Inconsistent address and mask'); addStatic(c, no, n, len, x, ad); };
const ex = (n: string) => +n >= 100;
const lineMode = (k: 'con' | 'vty') => (c: Cli) => { c.ln = c.d.g[k] ??= {}; c.mode = 'line'; };
const stpPrio = (c: Cli, vs: string, p?: number) => { for (const v of vlanSet(vs)) { if (p === undefined) delete c.d.g.stp?.[v]; else (c.d.g.stp ??= {})[v] = p; } };
const CONF = compile<Cli>([
  ['~hostname / <word>', (c, [n], no) => { const x = no ? 'Router' : n; if (!/^[A-Za-z][\w-]{0,30}$/.test(x)) return c.err('% Hostname contains one or more illegal characters.'); if ([...c.net.devs.values()].some(d => d !== c.d && d.g.name === x)) return c.err('% Otro equipo del laboratorio ya usa ese nombre.'); c.d.g.name = x; }],
  ['~enable secret / <word>', (c, [p], no) => { c.d.g.secret = no ? undefined : hash(p); }], ['enable secret 5 <word>', (c, [h]) => { c.d.g.secret = h; }],
  ['~enable password / <word>', (c, [p], no) => { c.d.g.enPass = no ? undefined : p; }], ['enable password 7 <word>', (c, [p]) => { c.d.g.enPass = dec7(p); }],
  ['~service password-encryption', (c, _, no) => { c.d.g.crypt = !no; }],
  ['~username <word> / (secret|password) <word>', (c, [u, , p], no) => { const l = (c.d.g.users ??= {}); if (no) delete l[u]; else l[u] = hash(p); }], ['username <word> secret 5 <word>', (c, [u, h]) => { (c.d.g.users ??= {})[u] = h; }],
  ['~banner motd / <line>', (c, [t], no) => { if (no) { c.d.g.banner = undefined; return; } const k = t[0], e = t.indexOf(k, 1); if (e < 1) return c.err('% Escribe el mensaje en una línea y entre dos símbolos iguales, por ejemplo #Acceso restringido#'); c.d.g.banner = t.slice(1, e); }],
  ['~ip domain-lookup', (c, _, no) => { c.d.g.lookup = no ? false : undefined; }], ['~ip domain lookup', (c, _, no) => { c.d.g.lookup = no ? false : undefined; }],
  ['~ip domain-name / <word>', (c, [n], no) => { c.d.g.domain = no ? undefined : n; }], ['~ip domain name / <word>', (c, [n], no) => { c.d.g.domain = no ? undefined : n; }],
  ['~ip name-server / <ip>', (c, [a], no) => { c.d.g.nameServer = no ? undefined : a; }], ['~ip host <word> / <ip>', (c, [n, a], no) => { const h = (c.d.g.hosts ??= {}); if (no) delete h[n.toLowerCase()]; else h[n.toLowerCase()] = a; }],
  ['crypto key generate rsa', c => { if (!c.d.g.domain) return c.err('% Please define a domain-name first.'); c.question('How many bits in the modulus [512]: ', false, s => { const n = +(s || 512); if (n < 360 || n > 4096) return c.err('% Valor fuera de rango (360 a 4096).'); c.d.g.rsa = n; c.print(`% Generating ${n} bit RSA keys, keys will be non-exportable...[OK]`); }); }],
  ['crypto key generate rsa general-keys modulus <360-4096>', (c, [n]) => { if (!c.d.g.domain) return c.err('% Please define a domain-name first.'); c.d.g.rsa = n; c.print(`% Generating ${n} bit RSA keys, keys will be non-exportable...[OK]`); }],
  ['interface <if>', (c, [n]) => { const i = enterIf(c, n); if (i) { c.ifs = [i]; c.mode = 'if'; } }],
  ['no interface <if>', (c, [n]) => { const i = c.net.ifn(c.d, n); if (!i || !['loop', 'svi', 'sub'].includes(i.t)) return c.err('% Solo se pueden borrar interfaces virtuales.'); c.d.ifs = c.d.ifs.filter(x => x !== i); }],
  ['interface range <line>', (c, [t]) => { const l: Iface[] = []; for (const p of t.split(',')) { const m = /^\s*([a-z]+\s*[\d/]*?)(\d+)\s*(?:-\s*(\d+))?\s*$/i.exec(p); if (!m) return c.err("% Invalid input detected at '^' marker."); for (let k = +m[2]; k <= +(m[3] ?? m[2]); k++) { const i = c.net.ifn(c.d, ifName(m[1] + k) ?? ''); if (!i) return c.err('% Invalid interface range'); l.push(i); } } c.ifs = l; c.mode = 'if'; }],
  ['~vlan <vlans>', (c, [t], no) => { const g = c.d.g.vlans!; for (const v of vlanSet(t)) { if (v < 1 || v > 4094) return c.err('% Bad VLAN list'); if (no) { if (v === 1) return c.err('% Default VLAN 1 may not be deleted.'); delete g[v]; } else { g[v] ??= 'VLAN' + String(v).padStart(4, '0'); c.vl = v; c.mode = 'vlan'; } } }, sw],
  ['line console 0', lineMode('con')], ['line vty <0-15>', lineMode('vty')], ['line vty <0-15> <0-15>', lineMode('vty')],
  ['~ip routing', (c, _, no) => { c.d.g.routing = !no; }, l3], ['~ipv6 unicast-routing', (c, _, no) => { c.d.g.routing6 = !no; }, l3],
  ['~ip default-gateway / <ip>', (c, [a], no) => { c.d.g.gw = no ? undefined : a; }],
  ['~ip route <ip> <mask> / <ip>', (c, [n, m, v], no) => route(c, no, n, m, { via: v }), l3], ['ip route <ip> <mask> <ip> <1-255>', (c, [n, m, v, ad]) => route(c, false, n, m, { via: v }, ad), l3],
  ['~ip route <ip> <mask> <if>', (c, [n, m, i], no) => { if (ifOr(c, i)) route(c, no, n, m, { ifn: i }); }, l3], ['ip route <ip> <mask> <if> <1-255>', (c, [n, m, i, ad]) => { if (ifOr(c, i)) route(c, false, n, m, { ifn: i }, ad); }, l3],
  ['~ipv6 route <pfx> / <ip6>', (c, [p, v], no) => { if (v && isLL(v)) return c.err('% Interface has to be specified for a link-local nexthop'); addStatic(c, no, netOf(p.a, p.len), p.len, { via: v }); }, l3], ['ipv6 route <pfx> <ip6> <1-254>', (c, [p, v, ad]) => addStatic(c, false, netOf(p.a, p.len), p.len, { via: v }, ad), l3],
  ['~ipv6 route <pfx> <if> <ip6>', (c, [p, i, v], no) => { if (ifOr(c, i)) addStatic(c, no, netOf(p.a, p.len), p.len, { ifn: i, via: v }); }, l3], ['~ipv6 route <pfx> <if>', (c, [p, i], no) => { if (ifOr(c, i)) addStatic(c, no, netOf(p.a, p.len), p.len, { ifn: i }); }, l3],
  ['~router rip', (c, _, no) => { if (no) { c.d.g.rip = undefined; return; } c.d.g.rip ??= { nets: [], passive: [] }; c.mode = 'rip'; }, l3],
  ['~router ospf <1-65535>', (c, [n], no) => { if (no) { c.d.g.ospf = undefined; return; } if (c.d.g.ospf && c.d.g.ospf.pid !== n) return c.err('% Este simulador admite un solo proceso OSPF por router.'); c.d.g.ospf ??= { pid: n, nets: [], passive: [] }; c.mode = 'ospf'; }, l3],
  ['~ip dhcp pool <word>', (c, [n], no) => { const l = (c.d.g.pools ??= []); if (no) { c.d.g.pools = l.filter(p => p.name !== n); return; } let p = l.find(x => x.name === n); if (!p) l.push((p = { name: n })); c.pool = p; c.mode = 'dhcp'; }],
  ['~ip dhcp excluded-address <ip>', (c, [a], no) => exclude(c, a, a, no)], ['~ip dhcp excluded-address <ip> <ip>', (c, [a, b], no) => { if (num(a) > num(b)) return c.err('% Invalid address range'); exclude(c, a, b, no); }],
  ['~access-list <1-199> / (permit|deny) <line>', (c, [n, act, t], no) => { if (no) { delete c.d.g.acls?.[n]; return; } addRule(c, String(n), ex(n), act, t); }, l3],
  ['~ip access-list (standard|extended) <word>', (c, [k, n], no) => { if (no) { delete c.d.g.acls?.[n]; return; } const a = (c.d.g.acls ??= {})[n]; if (a && a.ext !== (k === 'extended')) return c.err('% Ya existe una lista de otro tipo con ese nombre.'); c.d.g.acls[n] ??= { ext: k === 'extended', rules: [] }; c.acl = n; c.mode = 'acl'; }, l3],
  ['~ip nat inside source list <word> / interface <if> overload', (c, [a, i], no) => natDyn(c, no, { acl: a, ifn: i, over: true }), l3],
  ['~ip nat inside source list <word> pool <word>', (c, [a, p], no) => natDyn(c, no, { acl: a, pool: p }), l3], ['~ip nat inside source list <word> pool <word> overload', (c, [a, p], no) => natDyn(c, no, { acl: a, pool: p, over: true }), l3],
  ['~ip nat pool <word> / <ip> <ip> (netmask|prefix-length) <word>', (c, [n, a, b], no) => { const l = (c.d.g.natPools ??= {}); if (no) delete l[n]; else l[n] = [a, b]; }, l3],
  ['~ip nat inside source static <ip> <ip>', (c, [il, ig], no) => natFix(c, no, { il, ig }), l3],
  ['~ip nat inside source static (tcp|udp) <ip> <1-65535> <ip> <1-65535>', (c, [p, il, ilp, ig, igp], no) => natFix(c, no, { il, ig, p, ilp, igp }), l3],
  ['~ip nat inside source static (tcp|udp) <ip> <1-65535> interface <if> <1-65535>', (c, [p, il, ilp, ig, igp], no) => natFix(c, no, { il, ig, p, ilp, igp }), l3],
  ['~spanning-tree vlan <vlans>', (c, [vs], no) => { const s = new Set(c.d.g.stpOff ?? []); for (const v of vlanSet(vs)) if (no) s.add(v); else s.delete(v); c.d.g.stpOff = [...s]; }, sw],
  ['~spanning-tree vlan <vlans> priority / <0-61440>', (c, [vs, p], no) => { if (p % 4096) return c.err('% Bridge Priority must be in increments of 4096.'); stpPrio(c, vs, no ? undefined : p); }, sw],
  ['spanning-tree vlan <vlans> root (primary|secondary)', (c, [vs, k]) => stpPrio(c, vs, k === 'primary' ? 24576 : 28672), sw],
  ['~arp <ip> / <mac> arpa', (c, [a, m], no) => { const l = (c.d.g.arp ??= {}); if (no) delete l[a]; else l[a] = m; }],
  ['exit', c => { c.mode = 'priv'; }], ['end', c => { c.mode = 'priv'; }],
]);
function exclude(c: Cli, a: string, b: string, no: boolean) { const l = (c.d.g.excluded ??= []).filter(x => x[0] !== a || x[1] !== b); c.d.g.excluded = no ? l : [...l, [a, b]]; }
function natDyn(c: Cli, no: boolean, x: { acl: string; ifn?: string; pool?: string; over?: boolean }) { const l = (c.d.g.natOver ??= []).filter(o => o.acl !== x.acl); if (x.ifn && !ifOr(c, x.ifn)) return; if (!no && x.pool && !c.d.g.natPools?.[x.pool]) return c.err(`% Pool ${x.pool} not found`); c.d.g.natOver = no ? l : [...l, x]; c.d.rt.nat = []; }
function natFix(c: Cli, no: boolean, x: any) { const l = (c.d.g.natStatic ??= []).filter(o => !(o.il === x.il && o.ig === x.ig && o.igp === x.igp)); c.d.g.natStatic = no ? l : [...l, x]; c.d.rt.nat = []; }

// ---------- Interfaz ----------
const EXIT: Cmd<Cli>[] = [['exit', c => { c.mode = 'conf'; }], ['end', c => { c.mode = 'priv'; }]];
const isSw = (c: Cli) => c.ifs.every(i => !!i.sw), isL3 = (c: Cli) => c.ifs.every(i => !i.sw), one = (c: Cli) => isL3(c) && c.ifs.length === 1;
function address(c: Cli, a: string, m: string) {
  const i = c.i, len = maskLen(m); if (len < 0) return c.err(`% Bad mask 0x${num(m).toString(16).toUpperCase()} for address ${a}`);
  if (i.t === 'sub' && !i.tag) return c.err('% Configuring IP routing on a LAN subinterface is only allowed if that subinterface is already configured as part of an IEEE 802.10, IEEE 802.1Q, or ISL vLAN.');
  if (len < 31 && (a === netOf(a, len) || a === bcast(a, len))) return c.err(`Bad mask /${len} for address ${a}`);
  if (+a.split('.')[0] >= 224 || +a.split('.')[0] === 127 || a.startsWith('0.')) return c.err(`Not a valid host address - ${a}`);
  const o = c.subnetClash(i, a, len); if (o) return c.err(`% ${netOf(a, len)} overlaps with ${o.n}`);
  i.ip = a; i.len = len; i.dhcp = undefined;
}
const secure = (c: Cli, f: (s: PortSec) => void) => c.each(i => f((i.sec ??= { max: 1, viol: 'shutdown', macs: [] })));
const IF = compile<Cli>([
  ['~shutdown', (c, _, no) => c.each(i => { i.on = no; if (i.rt) { i.rt.errd = false; if (no && i.sec && !i.sec.sticky) i.rt.sec = undefined; } })],
  ['~description / <line>', (c, [t], no) => c.each(i => { i.desc = no ? undefined : t; })],
  ['ip address <ip> <mask>', (c, [a, m]) => address(c, a, m), one], ['ip address dhcp', c => { c.i.dhcp = true; c.i.ip = c.i.len = undefined; }, one],
  ['no ip address', c => { c.i.ip = c.i.len = c.i.dhcp = undefined; }, one], ['no ip address <ip> <mask>', c => { c.i.ip = c.i.len = undefined; }, one],
  ['ipv6 address <pfx>', (c, [p]) => ip6(c, p.a, p.len), one], ['ipv6 address <pfx> eui-64', (c, [p]) => ip6(c, eui64(p.a, c.i.mac), p.len), one],
  ['ipv6 address <ip6> link-local', (c, [a]) => { if (!isLL(a)) return c.err('% Invalid link-local address'); c.i.ll = a; c.i.v6 = true; }, one], ['~ipv6 address autoconfig', (c, _, no) => { c.i.auto6 = !no; }, one],
  ['no ipv6 address', c => { c.i.ip6 = undefined; c.i.ll = undefined; }, one], ['no ipv6 address <pfx>', (c, [p]) => { c.i.ip6 = c.i.ip6?.filter(x => x.a !== p.a); }, one], ['~ipv6 enable', (c, _, no) => { c.i.v6 = !no; }, one],
  ['~encapsulation dot1q / <1-4094>', (c, [v], no) => encap(c, no ? undefined : v), c => c.i.t === 'sub'], ['encapsulation dot1q <1-4094> native', (c, [v]) => encap(c, v, true), c => c.i.t === 'sub'],
  ['~ip helper-address / <ip>', (c, [a], no) => { c.i.helper = no ? undefined : a; }, one], ['~ip mtu / <68-1500>', (c, [n], no) => { c.i.mtu = no ? undefined : n; }, one],
  ['~ip access-group <word> (in|out)', (c, [n, w], no) => { if (w === 'in') c.i.aclIn = no ? undefined : n; else c.i.aclOut = no ? undefined : n; }, c => one(c) && l3(c)],
  ['~ip nat (inside|outside)', (c, [w], no) => { c.i.nat = no ? undefined : w; }, c => one(c) && l3(c)], ['~ip ospf cost / <1-65535>', (c, [n], no) => { c.i.cost = no ? undefined : n; }, c => one(c) && l3(c)],
  ['~speed (10|100|1000)', (c, [n], no) => c.each(i => { if (+n === 1000 && !i.n.startsWith('Gig')) return c.err('% Este puerto llega a 100 Mbps.'); i.speed = no ? undefined : +n; })], ['speed auto', c => c.each(i => { i.speed = undefined; })],
  ['~duplex (full|half)', (c, [k], no) => c.each(i => { i.duplex = no ? undefined : k; })], ['duplex auto', c => c.each(i => { i.duplex = undefined; })],
  ['~bandwidth / <1-10000000>', (c, [n], no) => c.each(i => { i.bw = no ? undefined : n; })],
  ['~clock rate / <1200-8000000>', (c, [n], no) => { const l = c.net.linkAt(c.d.id, c.i.n); if (l && l.a.d !== c.d.id) return c.err('%Error: This command applies only to DCE interfaces'); c.i.clock = no ? undefined : n; }, c => c.i.t === 'ser'],
  ['~switchport mode / (access|trunk)', (c, [m], no) => c.each(i => { i.mode = no ? 'dynamic auto' : m; }), isSw], ['switchport mode dynamic (auto|desirable)', (c, [m]) => c.each(i => { i.mode = ('dynamic ' + m) as any; }), isSw],
  ['~switchport access vlan / <1-4094>', (c, [v], no) => { if (!no && !c.d.g.vlans![v]) { c.d.g.vlans![v] = 'VLAN' + String(v).padStart(4, '0'); c.print(`% Access VLAN does not exist. Creating vlan ${v}`); } c.each(i => { i.vlan = no ? 1 : v; }); }, isSw],
  ['~switchport trunk native vlan / <1-4094>', (c, [v], no) => c.each(i => { i.native = no ? undefined : v; }), isSw],
  ['~switchport trunk allowed vlan / <vlans>', (c, [s], no) => c.each(i => { i.allow = no ? undefined : vlanStr(vlanSet(s)); }), isSw],
  ['switchport trunk allowed vlan (add|remove) <vlans>', (c, [k, s]) => c.each(i => { const v = vlanSet(i.allow ?? '1-4094'); for (const x of vlanSet(s)) if (k === 'add') v.add(x); else v.delete(x); i.allow = vlanStr(v); if (i.allow === '1-4094') i.allow = undefined; }), isSw],
  ['switchport trunk allowed vlan (all|none)', (c, [k]) => c.each(i => { i.allow = k === 'all' ? undefined : ''; }), isSw],
  ['~switchport port-security', (c, _, no) => { if (no) return c.each(i => { i.sec = undefined; if (i.rt) i.rt.sec = undefined; }); if (c.ifs.some(i => i.mode !== 'access')) return c.err(`Command rejected: ${c.i.n} is a dynamic port.`); secure(c, () => {}); }, isSw],
  ['switchport port-security maximum <1-132>', (c, [n]) => secure(c, s => { s.max = n; }), isSw], ['switchport port-security violation (shutdown|restrict|protect)', (c, [v]) => secure(c, s => { s.viol = v; }), isSw],
  ['~switchport port-security mac-address sticky', (c, _, no) => c.each(i => { const s = (i.sec ??= { max: 1, viol: 'shutdown', macs: [] }); s.sticky = !no; s.macs = no ? [] : [...(i.rt?.sec ?? s.macs)]; }), isSw],
  ['switchport port-security mac-address sticky <mac>', (c, [m]) => secure(c, s => { s.sticky = true; if (!s.macs.includes(m)) s.macs.push(m); }), isSw], ['switchport port-security mac-address <mac>', (c, [m]) => secure(c, s => { if (!s.macs.includes(m)) s.macs.push(m); }), isSw],
  ['no switchport', c => c.each(i => { i.sw = false; i.rt!.trunk = false; }), c => c.d.kind === 'l3switch' && isSw(c)], ['switchport', c => c.each(i => { i.sw = true; i.ip = i.len = undefined; }), c => c.d.kind === 'l3switch' && c.i.t === 'eth'],
  ['~spanning-tree cost / <1-200000000>', (c, [n], no) => c.each(i => { i.stpCost = no ? undefined : n; }), isSw],
  ...EXIT,
]);
function ip6(c: Cli, a: string, len: number) { if (isLL(a)) return c.err('% Para una dirección fe80 agrega link-local.'); if (len < 128 && len !== 127 && netOf(a, len) === a) c.print('% Aviso: esa dirección es el anycast de los routers de la subred.'); c.i.ip6 = [...(c.i.ip6 ?? []).filter(x => x.a !== a), { a, len }]; }
function encap(c: Cli, v?: number, nat = false) { if (v && c.d.ifs.some(x => x !== c.i && x.tag === v && x.n.split('.')[0] === c.i.n.split('.')[0])) return c.err('%Configuration of multiple subinterfaces of the same main interface with the same VID is not permitted.'); c.i.tag = v; c.i.nativeTag = nat || undefined; }

const passive = (k: 'rip' | 'ospf'): Cmd<Cli> => ['~passive-interface <if>', (c, [n], no) => { if (!ifOr(c, n)) return; const p = c.d.g[k]!, l = p.passive.filter(x => x !== n); p.passive = no ? l : [...l, n]; }];
const deflt = (k: 'rip' | 'ospf'): Cmd<Cli> => ['~default-information originate', (c, _, no) => { c.d.g[k]!.def = !no; }];
const major = (a: string) => { const n = +a.split('.')[0]; return netOf(a, n < 128 ? 8 : n < 192 ? 16 : 24); };
const TREE: Partial<Record<Mode, any>> = {
  user: USER, priv: PRIV, conf: CONF, if: IF,
  vlan: compile<Cli>([['~name / <word>', (c, [n], no) => { c.d.g.vlans![c.vl] = no ? 'VLAN' + String(c.vl).padStart(4, '0') : n; }], ...EXIT]),
  line: compile<Cli>([
    ['~password / <word>', (c, [p], no) => { c.ln.pass = no ? undefined : p; }], ['password 7 <word>', (c, [p]) => { c.ln.pass = dec7(p); }],
    ['~login', (c, _, no) => { c.ln.login = no ? 'no' : 'pass'; if (!no && !c.ln.pass) c.print("% Login disabled on line, until 'password' is set"); }], ['login local', c => { c.ln.login = 'local'; }],
    ['transport input (telnet|ssh|all|none)', (c, [t]) => { c.ln.tr = t; }], ['transport input telnet ssh', c => { c.ln.tr = 'all'; }], ['transport input ssh telnet', c => { c.ln.tr = 'all'; }], ...EXIT]),
  rip: compile<Cli>([['version 2', () => {}], ['version 1', c => c.err('% Este simulador solo incluye RIP versión 2.')], ['~network <ip>', (c, [a], no) => { const r = c.d.g.rip!, n = major(a), l = r.nets.filter(x => x !== n); r.nets = no ? l : [...l, n]; }], ['~auto-summary', (c, _, no) => { c.d.g.rip!.auto = no ? false : undefined; }], passive('rip'), deflt('rip'), ...EXIT]),
  ospf: compile<Cli>([
    ['~router-id / <ip>', (c, [a], no) => { c.d.g.ospf!.rid = no ? undefined : a; }],
    ['~network <ip> <wild> area <0-65535>', (c, [n, w, a], no) => { const o = c.d.g.ospf!, l = o.nets.filter(x => x.net !== n || x.wild !== w); if (!no && maskLen(w) > 0 && w !== '255.255.255.255') c.print('% Aviso: eso parece una máscara. OSPF espera una wildcard, como 0.0.0.255.'); o.nets = no ? l : [...l, { net: n, wild: w, area: a }]; }],
    passive('ospf'), deflt('ospf'), ...EXIT]),
  dhcp: compile<Cli>([
    ['~network / <ip> <mask>', (c, [n, m], no) => { if (no) { c.pool.net = undefined; return; } const l = maskLen(m); if (l < 0) return c.err('% Bad mask'); c.pool.net = netOf(n, l); c.pool.len = l; }],
    ['~default-router / <ip>', (c, [a], no) => { c.pool.gw = no ? undefined : a; }], ['~dns-server / <ip>', (c, [a], no) => { c.pool.dns = no ? undefined : a; }], ['~domain-name / <word>', (c, [n], no) => { c.pool.domain = no ? undefined : n; }], ...EXIT]),
  acl: compile<Cli>([
    ['(permit|deny) <line>', (c, [a, t]) => addRule(c, c.acl, c.d.g.acls![c.acl].ext, a, t)], ['<1-9999> (permit|deny) <line>', (c, [s, a, t]) => addRule(c, c.acl, c.d.g.acls![c.acl].ext, a, t, s)],
    ['no <1-9999>', (c, [s]) => { const r = c.d.g.acls![c.acl].rules; if (s % 10 || !r[s / 10 - 1]) return c.err('% Esa secuencia no existe.'); r.splice(s / 10 - 1, 1); }], ...EXIT]),
};
/** Funciones reales de IOS que este simulador no incluye. Se avisa en lugar de aceptarlas sin efecto. */
const UNSUP = /^(no\s+)?(router (eigrp|bgp|isis)|ipv6 (router|ospf|rip|dhcp|access-list|traffic)|vtp|channel-group|spanning-tree (mode|portfast|bpdu|guard)|snmp|ntp|aaa|logging|debug|monitor|standby|vrrp|crypto (?!key)|qos|class-map|policy-map|service-policy|ip (sla|http|multicast|pim|dhcp snooping|arp inspection)|switchport (voice|nonegotiate)|tunnel|ppp|encapsulation ppp|exec-timeout|clock set|redistribute|area)\b/i;
const HELP: Record<string, string> = {
  access: 'Puerto de una sola VLAN', 'access-group': 'Aplicar una lista de acceso', 'access-list': 'Crear una regla de acceso', 'access-lists': 'Listas de acceso', address: 'Dirección', arp: 'Tabla ARP', bandwidth: 'Ancho de banda declarado', banner: 'Mensaje de entrada', brief: 'Resumen', cdp: 'Vecinos conectados', clear: 'Borrar datos aprendidos', clock: 'Reloj del enlace serial', configure: 'Entrar a configuración', copy: 'Copiar configuración', crypto: 'Claves de cifrado', 'default-gateway': 'Puerta de enlace del switch', 'default-router': 'Puerta de enlace para los clientes', description: 'Comentario de la interfaz', dhcp: 'Direcciones automáticas', disable: 'Volver al modo usuario', 'dns-server': 'Servidor DNS para los clientes', dot1q: 'Etiquetas 802.1Q', duplex: 'Modo de transmisión', enable: 'Entrar al modo privilegiado', encapsulation: 'VLAN de la subinterfaz', end: 'Volver al modo privilegiado', erase: 'Borrar la configuración guardada', 'excluded-address': 'Direcciones que no se entregan', exit: 'Salir de este nivel', 'helper-address': 'Reenviar pedidos DHCP', history: 'Órdenes anteriores', hostname: 'Nombre del equipo', interface: 'Configurar una interfaz', interfaces: 'Estado de las interfaces', ip: 'Opciones de IPv4', ipv6: 'Opciones de IPv6', line: 'Accesos por consola y remotos', login: 'Pedir clave al entrar', mac: 'Tabla de direcciones MAC', mode: 'Tipo de puerto', mtu: 'Tamaño máximo de paquete', name: 'Nombre de la VLAN', nat: 'Traducción de direcciones', native: 'VLAN sin etiqueta', neighbors: 'Vecinos', network: 'Red que participa', ospf: 'Protocolo OSPF', password: 'Clave', ping: 'Probar si un destino responde', pool: 'Grupo de direcciones', 'port-security': 'Limitar qué equipos se conectan', reload: 'Reiniciar el equipo', rip: 'Protocolo RIP', route: 'Rutas', router: 'Protocolo de enrutamiento', 'running-config': 'Configuración en uso', secret: 'Clave guardada como resumen', service: 'Opciones generales', show: 'Mostrar información', shutdown: 'Apagar la interfaz', 'spanning-tree': 'Evitar bucles', speed: 'Velocidad', 'startup-config': 'Configuración guardada', static: 'Fijo', status: 'Estado de los puertos', switchport: 'Opciones de puerto de switch', telnet: 'Abrir una terminal remota', ssh: 'Terminal remota cifrada', terminal: 'Desde la terminal', traceroute: 'Ver los saltos hacia un destino', transport: 'Protocolos admitidos', trunk: 'Enlace que lleva varias VLAN', username: 'Usuario local', version: 'Versión', vlan: 'Redes virtuales', vty: 'Accesos remotos', write: 'Guardar la configuración', 'unicast-routing': 'Enrutar IPv6', routing: 'Enrutar IPv4',
};

/** Ejecuta varias líneas de configuración y devuelve los errores. Sirve para armar laboratorios y para los formularios. */
export function configure(net: Net, d: Dev, text: string, refresh = true): string[] {
  const c = new Cli(net, d), bad: string[] = []; c.mode = 'conf'; c.batch = true;
  for (const l of text.split('\n')) { if (!l.trim()) continue; c.buf = ''; c.exec(l); if (c.failed) bad.push(`${l.trim()} → ${c.buf.trim().split('\n').pop()}`); if ((c.mode as Mode) === 'priv') c.mode = 'conf'; }
  if (refresh) net.refresh();
  return bad;
}
remote.open = (net, d, conn) => {
  const c = new Cli(net, d); c.conn = conn;
  c.write = s => { if (c.conn) write(net, c.conn, s); };
  const g = d.g, ready = () => { if (g.banner) c.print('\n' + g.banner); };
  const start = () => { c.login(ready, g.vty, true); if (!(c as any).ask && c.conn) write(net, conn, c.prompt); };
  let first = conn.lp === 22, buf = '';
  conn.data = {
    kill: () => { c.conn = undefined; },
    exec: (s: string) => {
      buf += s; let k: number;
      while ((k = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, k); buf = buf.slice(k + 1);
        if (first) { first = false; const [u, p] = line.split('\t'); if (g.users?.[u] === hash(p) && g.vty?.login === 'local') { ready(); write(net, conn, c.prompt); } else { c.print('% Authentication failed'); c.kill(); } continue; }
        const a = (c as any).ask; if (a) { (c as any).ask = undefined; write(net, conn, a.hide ? '\n' : ''); a.cb(line); if (!(c as any).ask && c.conn && !c.busy) write(net, conn, c.prompt); continue; }
        c.exec(line); if (!c.busy && !(c as any).ask && c.conn) write(net, conn, c.prompt);
      }
    },
  };
  if (conn.lp === 23) { c.print('User Access Verification\n'); start(); }
};
