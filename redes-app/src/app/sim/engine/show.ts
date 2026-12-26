import { inNet, isLL, lenMask, macIos, vlanSet, vlanStr } from './addr';
import { Dev, Iface, SPEC, maxSpeed, short } from './model';
import type { Net, StpInfo } from './net';
import { Route, a4, a6, has6, ll, routes } from './ip';
import { numbered, ruleText } from './config';
import { major, ospfArea, ospfCost, rid } from './routing';
import { poolNet } from './services';
import { cols } from './term';

/** Salidas de «show». Leen el estado de la simulación; ninguna es un texto fijo. */

export const status = (i: Iface): [string, string] => (!i.on ? ['administratively down', 'down'] : [i.rt!.phys || i.t === 'loop' ? 'up' : 'down', i.rt!.up ? 'up' : 'down']);
const up = (net: Net, t: number) => { const s = Math.max(0, Math.floor((net.t - t) / 1000)); return [s / 3600, (s / 60) % 60, s % 60].map(x => String(Math.floor(x)).padStart(2, '0')).join(':'); };
const phys = (d: Dev) => d.ifs.filter(i => i.sw);

export function ipBrief(d: Dev) {
  return [cols([23, 16, 4, 7, 22], 'Interface', 'IP-Address', 'OK?', 'Method', 'Status', 'Protocol'), ...d.ifs.map(i => { const a = a4(i), s = status(i); return cols([23, 16, 4, 7, 22], i.n, a?.a ?? 'unassigned', 'YES', i.dhcp ? 'DHCP' : i.ip ? 'manual' : 'unset', ...s); })].join('\n');
}
export const ip6Brief = (d: Dev) => d.ifs.filter(i => !i.sw).map(i => cols([27], i.n, `[${status(i).join('/')}]`) + '\n' + (has6(i) ? a6(i).map(x => '    ' + x.a).join('\n') : '    unassigned')).join('\n');
export function iface(net: Net, d: Dev, i: Iface): string {
  const [s, p] = status(i), r = i.rt!, a = a4(i), l = net.linkAt(d.id, i.n);
  const o = [`${i.n} is ${r.errd ? 'down' : s}, line protocol is ${p}${r.errd ? ' (err-disabled)' : i.sw && i.t === 'eth' ? (r.up ? ' (connected)' : i.on ? ' (notconnect)' : ' (disabled)') : ''}`];
  if (i.desc) o.push('  Description: ' + i.desc);
  if (i.t !== 'ser' && i.t !== 'loop') o.push(`  Hardware address is ${macIos(i.mac)}`);
  if (a) o.push(`  Internet address is ${a.a}/${a.len}`);
  const bw = i.bw ?? (i.t === 'ser' ? 1544 : (i.speed ?? maxSpeed(i)) * 1000);
  o.push(`  MTU ${i.mtu ?? 1500} bytes, BW ${bw} Kbit`);
  if (i.t === 'eth') o.push(`  ${i.duplex === 'half' ? 'Half' : 'Full'}-duplex, ${i.speed ?? maxSpeed(i)}Mb/s`);
  if (i.t === 'ser') o.push(`  Encapsulation HDLC${l ? `, ${l.a.d === d.id ? 'DCE' : 'DTE'}${l.a.d === d.id ? `, clock rate ${i.clock ?? 'not set'}` : ''}` : ''}`);
  o.push(`     ${r.inp} packets input`, `     ${r.out} packets output, ${r.drop} drops`);
  if (r.why) o.push('  ! ' + r.why);
  return o.join('\n');
}
export function swStatus(d: Dev) {
  const w = [10, 19, 14, 11, 8, 7];
  return [cols(w, 'Port', 'Name', 'Status', 'Vlan', 'Duplex', 'Speed'), ...phys(d).map(i => cols(w, short(i.n), (i.desc ?? '').slice(0, 17), i.rt!.errd ? 'err-disabled' : !i.on ? 'disabled' : i.rt!.up ? 'connected' : 'notconnect', i.rt!.trunk ? 'trunk' : i.vlan, i.duplex ?? 'auto', i.speed ?? 'auto'))].join('\n');
}
export function vlanBrief(d: Dev) {
  const o = [cols([5, 33, 10], 'VLAN', 'Name', 'Status', 'Ports'), cols([5, 33, 10], '----', '-'.repeat(32), '---------', '-'.repeat(31))];
  for (const [v, n] of Object.entries(d.g.vlans!)) {
    const ps = phys(d).filter(i => !i.rt!.trunk && (i.vlan ?? 1) === +v).map(i => short(i.n)), rows = [];
    for (let k = 0; k < Math.max(1, ps.length); k += 4) rows.push(ps.slice(k, k + 4).join(', '));
    rows.forEach((r, k) => o.push(k ? ' '.repeat(48) + r : cols([5, 33, 10], v, n, 'active', r)));
  }
  return o.join('\n');
}
export function trunks(d: Dev) {
  const t = phys(d).filter(i => i.rt!.trunk && i.rt!.up);
  if (!t.length) return '';
  const all = Object.keys(d.g.vlans!).map(Number), ok = (i: Iface) => all.filter(v => !i.allow && i.allow === undefined ? true : vlanSet(i.allow || '0').has(v));
  return [cols([12, 14, 15, 14], 'Port', 'Mode', 'Encapsulation', 'Status', 'Native vlan'), ...t.map(i => cols([12, 14, 15, 14], short(i.n), i.mode === 'trunk' ? 'on' : i.mode === 'dynamic auto' ? 'auto' : 'desirable', '802.1q', 'trunking', i.native ?? 1)),
    '', cols([12], 'Port', 'Vlans allowed on trunk'), ...t.map(i => cols([12], short(i.n), i.allow === undefined ? '1-4094' : i.allow || 'none')),
    '', cols([12], 'Port', 'Vlans in spanning tree forwarding state and not pruned'), ...t.map(i => cols([12], short(i.n), vlanStr(ok(i).filter(v => !i.rt!.blk.has(v))) || 'none'))].join('\n');
}
export function switchport(d: Dev, i: Iface) {
  return [`Name: ${short(i.n)}`, 'Switchport: Enabled', `Administrative Mode: ${i.mode === 'access' ? 'static access' : i.mode}`, `Operational Mode: ${!i.rt!.up ? 'down' : i.rt!.trunk ? 'trunk' : 'static access'}`, `Access Mode VLAN: ${i.vlan ?? 1} (${d.g.vlans?.[i.vlan ?? 1] ?? 'Inactive'})`, `Trunking Native Mode VLAN: ${i.native ?? 1}`, `Trunking VLANs Enabled: ${i.allow === undefined ? 'ALL' : i.allow || 'none'}`].join('\n');
}
export function macTable(net: Net, d: Dev) {
  const rows = [...d.rt.mac].filter(([, e]: any) => net.t - e.t < 300000).map(([k, e]: any) => { const [v, m] = k.split('|'); return cols([8, 18, 12], v.padStart(4), macIos(m), 'DYNAMIC', short(e.port)); });
  return ['          Mac Address Table', '-'.repeat(43), cols([8, 18, 12], 'Vlan', 'Mac Address', 'Type', 'Ports'), cols([8, 18, 12], '----', '-----------', '--------', '-----'), ...rows].join('\n');
}
export function arp(net: Net, d: Dev) {
  const w = [10, 17, 11, 17, 7], o = [cols(w, 'Protocol', 'Address', 'Age (min)', 'Hardware Addr', 'Type', 'Interface')];
  for (const i of d.ifs) { const a = a4(i); if (a && i.rt!.up && i.t !== 'ser' && i.t !== 'loop') o.push(cols(w, 'Internet', a.a, '-', macIos(i.mac), 'ARPA', i.n)); }
  for (const [a, e] of d.rt.arp) if (!a.includes(':')) o.push(cols(w, 'Internet', a, Math.floor((net.t - e.t) / 60000), macIos(e.mac), 'ARPA', e.ifn));
  for (const [a, m] of Object.entries(d.g.arp ?? {})) o.push(cols(w, 'Internet', a, '-', macIos(m), 'ARPA', ''));
  return o.join('\n');
}
export const nd = (net: Net, d: Dev) => [cols([42, 5, 17], 'IPv6 Address', 'Age', 'Link-layer Addr', 'Interface'), ...[...d.rt.arp].filter(([a]: any) => a.includes(':')).map(([a, e]: any) => cols([42, 5, 17], a.split('%')[0], Math.floor((net.t - e.t) / 60000), macIos(e.mac), short(e.ifn)))].join('\n');

const by = (a: Route, b: Route) => { const k = (r: Route) => r.net.split('.').map(x => x.padStart(3, '0')).join('.') + r.len; return k(a) < k(b) ? -1 : 1; };
export function route4(net: Net, d: Dev, only?: string) {
  let rs = routes(d).filter(r => r.v === 4);
  const gw = rs.find(r => r.len === 0);
  if (only) rs = rs.filter(r => (only === 'connected' ? 'CL' : only[0].toUpperCase()).includes(r.src));
  const tag = (r: Route) => (r.src === 'S' && r.len === 0 ? 'S*' : r.src === 'R' && !r.len ? 'R*' : r.src === 'O' && !r.len ? 'O*E2' : r.src).padEnd(5);
  const line = (r: Route) => { const t = [...d.rt.rip.values()].find((x: any) => x.net === r.net && x.len === r.len)?.t; return `${tag(r)} ${r.net}/${r.len} ${r.src === 'C' ? `is directly connected, ${r.ifn}` : r.src === 'L' ? `is directly connected, ${r.ifn}` : r.via ? `[${r.ad}/${r.m}] via ${r.via}${r.src === 'R' && t !== undefined ? ', ' + up(net, t) : ''}${r.ifn ? ', ' + r.ifn : ''}` : `is directly connected, ${r.ifn}`}`; };
  const o = only ? [] : ['Codes: C - connected, L - local, S - static, R - RIP, O - OSPF, * - candidate default', '', gw ? `Gateway of last resort is ${gw.via ?? '0.0.0.0'} to network 0.0.0.0` : 'Gateway of last resort is not set', ''];
  const groups = new Map<string, Route[]>();
  for (const r of rs.sort(by)) { const m = r.len ? major(r.net) : ''; groups.set(m, [...(groups.get(m) ?? []), r]); }
  for (const [m, l] of groups) {
    const cl = m && (+m.split('.')[0] < 128 ? 8 : +m.split('.')[0] < 192 ? 16 : 24);
    if (cl && l.some(r => r.len > cl)) { const ms = new Set(l.map(r => r.len)).size; o.push(`      ${m}/${cl} is ${ms > 1 ? 'variably ' : ''}subnetted, ${l.length} subnets${ms > 1 ? `, ${ms} masks` : ''}`); }
    o.push(...l.map(line));
  }
  return o.join('\n');
}
export const route6 = (d: Dev) => ['IPv6 Routing Table', 'Codes: C - Connected, L - Local, S - Static', ...routes(d).filter(r => r.v === 6).flatMap(r => [`${r.src}   ${r.net}/${r.len} [${r.ad}/${r.m}]`, `     via ${[r.via, r.ifn].filter(Boolean).join(', ') || '::'}${r.src === 'C' ? ', directly connected' : r.src === 'L' ? ', receive' : ''}`])].join('\n');

export function stp(net: Net, d: Dev) {
  const o: string[] = [];
  for (const [v, s] of d.rt.stp as Map<number, StpInfo>) {
    const mine = s.root === d.ifs[0].mac;
    o.push(`VLAN${String(v).padStart(4, '0')}`, '  Spanning tree enabled protocol ieee', `  Root ID    Priority    ${s.rootPrio}`, `             Address     ${macIos(s.root)}`, mine ? '             This bridge is the root' : `             Cost        ${s.cost}\n             Port        ${s.port ?? '-'}`,
      '', `  Bridge ID  Priority    ${s.prio}`, `             Address     ${macIos(d.ifs[0].mac)}`, '', cols([17, 5, 4, 10], 'Interface', 'Role', 'Sts', 'Cost'), cols([17, 5, 4, 10], '-'.repeat(15), '----', '---', '---------'));
    for (const [n, r] of s.roles) { const i = d.ifs.find(x => x.n === n)!; o.push(cols([17, 5, 4, 10], short(n), r === 'raíz' ? 'Root' : r === 'designado' ? 'Desg' : 'Altn', r === 'alternativo' ? 'BLK' : 'FWD', i.stpCost ?? ((i.speed ?? maxSpeed(i)) >= 1000 ? 4 : (i.speed ?? 100) === 10 ? 100 : 19))); }
    o.push('');
  }
  void net;
  return o.join('\n') || 'No spanning tree instance exists.';
}
export function protocols(net: Net, d: Dev) {
  const o: string[] = [], g = d.g;
  if (g.rip) o.push('Routing Protocol is "rip"', '  Sending updates every 30 seconds', `  Automatic network summarization is ${g.rip.auto === false ? 'not ' : ''}in effect`, '  Default version control: send version 2, receive version 2', '  Routing for Networks:', ...g.rip.nets.map(n => '    ' + n), ...(g.rip.passive.length ? ['  Passive Interface(s):', ...g.rip.passive.map(n => '    ' + n)] : []), '  Distance: (default is 120)', '');
  if (g.ospf) o.push(`Routing Protocol is "ospf ${g.ospf.pid}"`, `  Router ID ${rid(d) || '(sin dirección activa)'}`, '  Routing for Networks:', ...g.ospf.nets.map(n => `    ${n.net} ${n.wild} area ${n.area}`), ...(g.ospf.passive.length ? ['  Passive Interface(s):', ...g.ospf.passive.map(n => '    ' + n)] : []), '  Distance: (default is 110)', '');
  void net;
  return o.join('\n');
}
export const ospfNbr = (net: Net, d: Dev) => [cols([16, 6, 16, 12, 16], 'Neighbor ID', 'Pri', 'State', 'Dead Time', 'Address', 'Interface'), ...[...d.rt.nbr.values()].map((n: any) => cols([16, 6, 16, 12, 16], n.rid, 1, n.full ? 'FULL/  -' : 'INIT/  -', '00:00:' + String(Math.max(0, 40 - Math.floor((net.t - n.t) / 1000))).padStart(2, '0'), n.ip, n.ifn))].join('\n');
export const ospfIf = (d: Dev) => d.ifs.filter(i => i.rt!.up && ospfArea(d, i) !== null).map(i => `${i.n} is up, line protocol is up\n  Internet Address ${a4(i)!.a}/${a4(i)!.len}, Area ${ospfArea(d, i)}\n  Router ID ${rid(d)}, Cost: ${ospfCost(i)}\n  Timer intervals configured, Hello 10, Dead 40${d.g.ospf!.passive.includes(i.n) ? '\n  No Hellos (Passive interface)' : ''}`).join('\n');
export const ospfDb = (d: Dev) => ['            OSPF Router with ID (' + (rid(d) || '-') + ')', '', cols([17, 13], 'Link ID', 'Seq#', 'Link count'), ...[...d.rt.lsdb.values()].map((l: any) => cols([17, 13], l.rid, '0x' + (0x80000000 + (l.seq % 65536)).toString(16), l.links.length))].join('\n');
export const dhcpBind = (net: Net, d: Dev) => [cols([17, 20, 24], 'IP address', 'Hardware address', 'Lease', 'Type'), ...[...d.rt.leases].filter(([, l]: any) => !l.offer).map(([a, l]: any) => cols([17, 20, 24], a, macIos(l.mac), 'desde hace ' + up(net, l.t), 'Automatic'))].join('\n');
export const dhcpPool = (d: Dev) => (d.g.pools ?? []).map(p => { const n = poolNet(p), used = [...d.rt.leases].filter(([a, l]: any) => !l.offer && inNet(a, n.net, n.len)).length; return `Pool ${p.name} :\n Network            : ${p.net ? `${n.net} ${lenMask(n.len)}` : 'sin configurar'}\n Default router     : ${p.gw ?? '-'}\n Total addresses    : ${2 ** (32 - n.len) - 2}\n Leased addresses   : ${used}`; }).join('\n');
export function nat(d: Dev) {
  const w = [5, 24, 24, 24], o = [cols(w, 'Pro', 'Inside global', 'Inside local', 'Outside local', 'Outside global')];
  for (const s of d.g.natStatic ?? []) o.push(cols(w, s.p ?? '---', s.ig + (s.p ? ':' + s.igp : ''), s.il + (s.p ? ':' + s.ilp : ''), '---', '---'));
  for (const e of d.rt.nat) o.push(cols(w, e.p, `${e.ig}:${e.igp}`, `${e.il}:${e.ilp}`, `${e.og}:${e.ogp}`, `${e.og}:${e.ogp}`));
  return o.join('\n');
}
export const acls = (d: Dev, only?: string) => Object.entries(d.g.acls ?? {}).filter(([n]) => !only || n === only).map(([n, a]) => `${a.ext ? 'Extended' : 'Standard'} IP access list ${n}\n` + a.rules.map((r, k) => { const h = d.rt.hits?.get(n + k); return `    ${(k + 1) * 10} ${ruleText(r, a.ext)}${h ? ` (${h} matches)` : ''}`; }).join('\n')).join('\n');
export function portSec(d: Dev, i?: Iface) {
  if (i) { const s = i.sec, r = i.rt!; return [`Port Security              : ${s ? 'Enabled' : 'Disabled'}`, `Port Status                : ${r.errd ? 'Secure-shutdown' : s && r.up ? 'Secure-up' : 'Secure-down'}`, `Violation Mode             : ${s?.viol ?? 'shutdown'}`, `Maximum MAC Addresses      : ${s?.max ?? 1}`, `Total MAC Addresses        : ${r.sec?.size ?? 0}`, `Sticky MAC Addresses       : ${s?.sticky ? s.macs.length : 0}`, `Security Violation Count   : ${r.viol ?? 0}`].join('\n'); }
  const w = [12, 15, 14, 20];
  return [cols(w, 'Secure Port', 'MaxSecureAddr', 'CurrentAddr', 'SecurityViolation', 'Security Action'), ...d.ifs.filter(x => x.sec).map(x => cols(w, short(x.n), x.sec!.max, x.rt!.sec?.size ?? 0, x.rt!.viol ?? 0, x.sec!.viol))].join('\n');
}
export function cdp(net: Net, d: Dev) {
  const w = [17, 18, 12, 14], o = [cols(w, 'Device ID', 'Local Intrfce', 'Capability', 'Platform', 'Port ID')];
  for (const i of d.ifs) for (const p of net.peers(d, i)) if (SPEC[p.d.kind].ios && i.rt!.up) o.push(cols(w, p.d.g.name, short(i.n), p.d.kind === 'router' ? 'R' : p.d.kind === 'l3switch' ? 'R S' : 'S', SPEC[p.d.kind].label, short(p.i.n)));
  return o.join('\n');
}
export const ipIf = (d: Dev, i: Iface) => { const a = a4(i), [s, p] = status(i); return [`${i.n} is ${s}, line protocol is ${p}`, a ? `  Internet address is ${a.a}/${a.len}` : '  Internet protocol processing disabled', `  MTU is ${i.mtu ?? 1500} bytes`, `  Helper address is ${i.helper ?? 'not set'}`, `  Outgoing access list is ${i.aclOut ?? 'not set'}`, `  Inbound  access list is ${i.aclIn ?? 'not set'}`].join('\n'); };
export const ip6If = (i: Iface) => { const [s, p] = status(i); return [`${i.n} is ${s}, line protocol is ${p}`, `  IPv6 is ${has6(i) ? 'enabled' : 'disabled'}, link-local address is ${has6(i) ? ll(i) : '-'}`, '  Global unicast address(es):', ...a6(i).filter(x => !isLL(x.a)).map(x => `    ${x.a}, subnet length ${x.len}`)].join('\n'); };
export { numbered };
