import { flip, lenMask, macIos } from './addr';
import { Acl, Dev, Iface, Rule, SPEC } from './model';

/** Escribe la configuración de un equipo como lo hace «show running-config». Ese texto se puede volver a cargar. */

const X = 'dsfd;kfoA,.iyewrkldJKDHSUBsgvca69834ncxv9873254k;fg87';
export const enc7 = (s: string) => '08' + [...s].map((c, i) => (c.charCodeAt(0) ^ X.charCodeAt((8 + i) % X.length)).toString(16).padStart(2, '0').toUpperCase()).join('');
export const dec7 = (h: string) => { const o = +h.slice(0, 2); return (h.slice(2).match(/../g) ?? []).map((x, i) => String.fromCharCode(parseInt(x, 16) ^ X.charCodeAt((o + i) % X.length))).join(''); };
/** Resumen de un solo sentido, para no guardar la clave. No es criptografía real. */
export function hash(s: string): string { let a = 0x811c9dc5, b = 5381; for (const c of 'mERr' + s) { a = Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0; b = (Math.imul(b, 33) + c.charCodeAt(0)) >>> 0; } return '$1$mERr$' + a.toString(36) + b.toString(36); }

const side = (a: string, w: string) => (w === '255.255.255.255' ? 'any' : w === '0.0.0.0' ? 'host ' + a : a + ' ' + w);
const op = (o?: string, p?: number[]) => (o ? ` ${o} ${p!.join(' ')}` : '');
export const ruleText = (r: Rule, ext: boolean) => ext
  ? `${r.act} ${r.p} ${side(r.src, r.sw)}${op(r.sop, r.sp)} ${side(r.dst, r.dw)}${op(r.dop, r.dp)}${r.icmp ? ' ' + r.icmp : ''}${r.est ? ' established' : ''}`
  : `${r.act} ${side(r.src, r.sw)}`;
export const numbered = (n: string, a: Acl) => /^\d+$/.test(n) && (a.ext ? +n >= 100 : +n < 100);

export function ifaceCfg(d: Dev, i: Iface): string[] {
  const o: string[] = [], s = SPEC[d.kind], p = (x: string) => o.push(' ' + x);
  if (i.desc) p('description ' + i.desc);
  if (i.t === 'sub' && i.tag) p(`encapsulation dot1Q ${i.tag}${i.nativeTag ? ' native' : ''}`);
  if (s.sw && s.l3 && !i.sw && i.t === 'eth') p('no switchport');
  if (i.sw) {
    if (i.vlan && i.vlan !== 1) p('switchport access vlan ' + i.vlan);
    if (i.native && i.native !== 1) p('switchport trunk native vlan ' + i.native);
    if (i.allow !== undefined) p('switchport trunk allowed vlan ' + (i.allow || 'none'));
    if (i.mode !== 'dynamic auto') p('switchport mode ' + i.mode);
    if (i.sec) { p('switchport port-security'); if (i.sec.max !== 1) p('switchport port-security maximum ' + i.sec.max); if (i.sec.viol !== 'shutdown') p('switchport port-security violation ' + i.sec.viol); if (i.sec.sticky) p('switchport port-security mac-address sticky'); for (const m of i.sec.macs) p(`switchport port-security mac-address ${i.sec.sticky ? 'sticky ' : ''}${macIos(m)}`); }
    if (i.stpCost) p('spanning-tree cost ' + i.stpCost);
  } else {
    p(i.dhcp ? 'ip address dhcp' : i.ip ? `ip address ${i.ip} ${lenMask(i.len!)}` : 'no ip address');
    if (i.aclIn) p(`ip access-group ${i.aclIn} in`);
    if (i.aclOut) p(`ip access-group ${i.aclOut} out`);
    if (i.helper) p('ip helper-address ' + i.helper);
    if (i.nat) p('ip nat ' + i.nat);
    if (i.mtu) p('ip mtu ' + i.mtu);
    if (i.cost) p('ip ospf cost ' + i.cost);
    if (i.ll) p(`ipv6 address ${i.ll} link-local`);
    for (const a of i.ip6 ?? []) p(`ipv6 address ${a.a}/${a.len}`);
    if (i.auto6) p('ipv6 address autoconfig');
    if (i.v6) p('ipv6 enable');
  }
  if (i.speed) p('speed ' + i.speed);
  if (i.duplex) p('duplex ' + i.duplex);
  if (i.bw) p('bandwidth ' + i.bw);
  if (i.t === 'ser' && i.clock) p('clock rate ' + i.clock);
  if (!i.on) p('shutdown'); else if (d.kind === 'router' && i.t !== 'loop' && i.t !== 'sub') p('no shutdown'); else if (i.t === 'svi' && i.n === 'Vlan1') p('no shutdown');
  return o;
}
export function runCfg(d: Dev): string {
  const g = d.g, s = SPEC[d.kind], o: string[] = [], p = (...x: string[]) => o.push(...x), pw = (x: string) => (g.crypt ? '7 ' + enc7(x) : x);
  if (g.crypt) p('service password-encryption');
  p('hostname ' + g.name, '!');
  if (g.secret) p('enable secret 5 ' + g.secret);
  if (g.enPass) p('enable password ' + pw(g.enPass));
  for (const [a, b] of g.excluded ?? []) p(`ip dhcp excluded-address ${a}${a === b ? '' : ' ' + b}`);
  for (const q of g.pools ?? []) { p('ip dhcp pool ' + q.name); if (q.net) p(` network ${q.net} ${lenMask(q.len!)}`); if (q.gw) p(' default-router ' + q.gw); if (q.dns) p(' dns-server ' + q.dns); if (q.domain) p(' domain-name ' + q.domain); p('!'); }
  if (g.lookup === false) p('no ip domain-lookup');
  if (g.domain) p('ip domain-name ' + g.domain);
  if (g.nameServer) p('ip name-server ' + g.nameServer);
  for (const [n, a] of Object.entries(g.hosts ?? {})) p(`ip host ${n} ${a}`);
  if (g.routing6) p('ipv6 unicast-routing');
  if (d.kind === 'l3switch' && g.routing) p('ip routing');
  for (const [u, x] of Object.entries(g.users ?? {})) p(`username ${u} secret 5 ${x}`);
  for (const [v, n] of Object.entries(g.stp ?? {})) p(`spanning-tree vlan ${v} priority ${n}`);
  for (const v of g.stpOff ?? []) p('no spanning-tree vlan ' + v);
  for (const [v, n] of Object.entries(s.ios && s.sw ? g.vlans! : {})) if (+v !== 1) p('vlan ' + v, ' name ' + n);
  p('!');
  for (const i of d.ifs) p('interface ' + i.n, ...ifaceCfg(d, i), '!');
  if (g.ospf) { p('router ospf ' + g.ospf.pid); if (g.ospf.rid) p(' router-id ' + g.ospf.rid); for (const n of g.ospf.passive) p(' passive-interface ' + n); for (const n of g.ospf.nets) p(` network ${n.net} ${n.wild} area ${n.area}`); if (g.ospf.def) p(' default-information originate'); p('!'); }
  if (g.rip) { p('router rip', ' version 2'); if (g.rip.auto === false) p(' no auto-summary'); for (const n of g.rip.nets) p(' network ' + n); for (const n of g.rip.passive) p(' passive-interface ' + n); if (g.rip.def) p(' default-information originate'); p('!'); }
  for (const [n, r] of Object.entries(g.natPools ?? {})) p(`ip nat pool ${n} ${r[0]} ${r[1]} netmask 255.255.255.0`);
  for (const n of g.natOver ?? []) p(`ip nat inside source list ${n.acl} ${n.ifn ? 'interface ' + n.ifn : 'pool ' + n.pool}${n.over ? ' overload' : ''}`);
  for (const n of g.natStatic ?? []) p(`ip nat inside source static ${n.p ? `${n.p} ${n.il} ${n.ilp} ${/^\d/.test(n.ig) ? n.ig : 'interface ' + n.ig} ${n.igp}` : `${n.il} ${n.ig}`}`);
  if (g.gw) p('ip default-gateway ' + g.gw);
  for (const r of g.statics ?? []) p(r.net.includes(':') ? `ipv6 route ${r.net}/${r.len} ${[r.ifn, r.via].filter(Boolean).join(' ')}${r.ad > 1 ? ' ' + r.ad : ''}` : `ip route ${r.net} ${lenMask(r.len)} ${r.via ?? r.ifn}${r.ad > 1 ? ' ' + r.ad : ''}`);
  for (const [n, a] of Object.entries(g.acls ?? {})) if (numbered(n, a)) for (const r of a.rules) p(`access-list ${n} ${ruleText(r, a.ext)}`); else p(`ip access-list ${a.ext ? 'extended' : 'standard'} ${n}`, ...a.rules.map(r => ' ' + ruleText(r, a.ext)), '!');
  for (const [a, m] of Object.entries(g.arp ?? {})) p(`arp ${a} ${macIos(m)} arpa`);
  if (g.banner) p(`banner motd #${g.banner}#`);
  p('!');
  const line = (h: string, l: typeof g.vty) => { p(h); if (l?.pass) p(' password ' + pw(l.pass)); if (l?.login) p(l.login === 'pass' ? ' login' : l.login === 'local' ? ' login local' : ' no login'); if (l?.tr) p(' transport input ' + l.tr); };
  line('line console 0', g.con); line('line vty 0 15', g.vty);
  p('!', 'end');
  return o.join('\n');
}
export const wildOf = (len: number) => flip(lenMask(len));
