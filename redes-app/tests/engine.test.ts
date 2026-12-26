import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canon, eui64, hostProblem, linkLocal, maskLen, solicited, str6, parse6, wildMatch } from '../src/app/sim/engine/addr';
import { Net } from '../src/app/sim/engine/net';
import { Cli, configure } from '../src/app/sim/engine/ios';
import { Shell } from '../src/app/sim/engine/host';
import { runCfg, dec7, enc7 } from '../src/app/sim/engine/config';
import { Lab, TopoSpec, apply, build, perform } from '../src/app/sim/labs/kit';
import { SPEC } from '../src/app/sim/engine/model';

const net = (t: TopoSpec) => Net.from(build(t));
const lab = (n: Net) => new Lab(n);
/** Escribe órdenes en una terminal y devuelve lo que muestra. */
function type(n: Net, dev: string, ...lines: string[]) {
  const d = n.dev(dev), t: any = SPEC[d.kind].ios ? new Cli(n, d) : new Shell(n, d);
  for (const l of lines) { t.input(l); const end = n.t + 60000; while (t.busy && !t.sub && n.t < end) n.run(n.t + 20); n.run(n.t + 500); }
  return t.buf as string;
}
const ok = (c: Lab, r: boolean) => assert.ok(r, c.why);

test('direcciones', () => {
  assert.equal(str6(parse6('2001:0db8:0000:0000:0001:0000:0000:0001')!), '2001:db8::1:0:0:1');
  assert.equal(canon('::'), '::'); assert.equal(canon('1::2::3'), null); assert.equal(canon('10.0.0.256'), null);
  assert.equal(solicited('2001:db8::1:2'), 'ff02::1:ff01:2');
  assert.equal(eui64('2001:db8::', '020000000001'), '2001:db8::ff:fe00:1');
  assert.ok(linkLocal('021122334455').startsWith('fe80::11:22ff:fe33:4455'));
  assert.equal(maskLen('255.255.255.192'), 26); assert.equal(maskLen('255.0.255.0'), -1);
  assert.ok(hostProblem('192.168.1.64', 26)); assert.ok(hostProblem('192.168.1.127', 26)); assert.equal(hostProblem('192.168.1.65', 26), null);
  assert.ok(wildMatch('10.1.2.3', '10.1.0.0', '0.0.255.255')); assert.ok(!wildMatch('10.2.2.3', '10.1.0.0', '0.0.255.255'));
  assert.equal(dec7(enc7('cisco')), 'cisco');
});
const LAN: TopoSpec = { dev: 'S1 switch 300 200;PC1 pc 100 100;PC2 pc 100 300;PC3 pc 500 200', wire: 'PC1 S1:f0/1;PC2 S1:f0/2;PC3 S1:f0/3', cfg: { PC1: 'ip 192.168.1.1/24', PC2: 'ip 192.168.1.2/24', PC3: 'ip 192.168.2.3/24' } };
test('misma red, ARP y tabla MAC', () => {
  const n = net(LAN); n.run(100);
  const o = type(n, 'PC1', 'ping 192.168.1.2', 'arp -a'); assert.match(o, /recibidos = 4/); assert.match(o, /192\.168\.1\.2 .*dinámico/);
  assert.match(type(n, 'S1', 'show mac address-table'), /DYNAMIC +Fa0\/1/);
  const c = lab(n); assert.ok(!c.ping('PC1', 'PC3')); assert.match(c.why, /no tiene puerta de enlace/);
});
test('cables: tipo, distancia y apagado', () => {
  const n = net({ dev: 'PC1 pc 0 0;PC2 pc 100 0', wire: 'PC1 PC2 straight', cfg: { PC1: 'ip 10.0.0.1/8', PC2: 'ip 10.0.0.2/8' } });
  assert.ok(!lab(n).ping('PC1', 'PC2')); perform(n, { swap: 'PC1 cross' }); ok(lab(n), lab(n).ping('PC1', 'PC2'));
  perform(n, { swap: 'PC1 cross 150' }); assert.match(n.fault(n.links[0])!, /150 m/);
  const m = net(LAN), p = m.add('pc', 0, 0); assert.match(m.connect('fiber', p.id, 'FastEthernet0', 'd1', 'GigabitEthernet0/1')!, /no admite/);
});
test('VLAN, troncal y router con subinterfaces', () => {
  const n = net({ dev: 'S1 switch 0 0;S2 switch 100 0;R1 router 50 50;A pc 0 0;B pc 0 0;C pc 0 0', wire: 'A S1:f0/1;B S1:f0/2;C S2:f0/1;S1:g0/1 S2:g0/1;R1:g0/0 S1:g0/2', cfg: { A: 'ip 10.10.0.1/24\ngw 10.10.0.254', B: 'ip 10.20.0.1/24\ngw 10.20.0.254', C: 'ip 10.10.0.2/24\ngw 10.10.0.254' } });
  apply(n, n.dev('S1'), 'vlan 10\nvlan 20\nint f0/1\nsw mode acc\nsw acc vlan 10\nint f0/2\nsw mode acc\nsw acc vlan 20\nint g0/1\nsw mode trunk\nint g0/2\nsw mode trunk');
  apply(n, n.dev('S2'), 'int f0/1\nswitchport access vlan 10');
  apply(n, n.dev('R1'), 'int g0/0\nno sh\nint g0/0.10\nencap dot1q 10\nip add 10.10.0.254 255.255.255.0\nint g0/0.20\nencap dot1q 20\nip add 10.20.0.254 255.255.255.0');
  const c = lab(n); ok(c, c.pings('A>C', 'A>B', 'B>C')); assert.deepEqual(c.path('A', 'B'), ['10.10.0.254', '10.20.0.1']);
  assert.match(type(n, 'S2', 'show interfaces trunk'), /Gi0\/1 +auto/); // DTP: el extremo automático se vuelve troncal
  apply(n, n.dev('S1'), 'int g0/1\nswitchport trunk allowed vlan 20'); assert.ok(!lab(n).ping('A', 'C'));
});
test('STP rompe el bucle; sin STP hay tormenta', () => {
  const t: TopoSpec = { dev: 'S1 switch 0 0;S2 switch 0 0;S3 switch 0 0;A pc 0 0;B pc 0 0', wire: 'S1:g0/1 S2:g0/1;S2:g0/2 S3:g0/1;S3:g0/2 S1:g0/2;A S1:f0/1;B S3:f0/1', cfg: { A: 'ip 10.0.0.1/24', B: 'ip 10.0.0.2/24' } };
  const n = net(t), blk = () => ['S1', 'S2', 'S3'].flatMap(s => n.dev(s).ifs.filter(i => i.rt!.blk.has(1)).map(i => s + i.n));
  assert.equal(blk().length, 1); ok(lab(n), lab(n).ping('A', 'B'));
  apply(n, n.dev('S3'), 'spanning-tree vlan 1 root primary'); assert.ok(n.dev('S3').rt.stp.get(1).port === undefined); assert.match(type(n, 'S3', 'show spanning-tree'), /This bridge is the root/); assert.ok(blk().every(b => !b.startsWith('S3')));
  perform(n, { unwire: 'S1:g0/2' }); assert.equal(blk().length, 0); ok(lab(n), lab(n).ping('A', 'B'));
  const m = net(t); for (const s of ['S1', 'S2', 'S3']) apply(m, m.dev(s), 'no spanning-tree vlan 1'); const t0 = Date.now(); assert.ok(!lab(m).ping('A', 'B')); m.run(3000); assert.ok(m.storm); assert.ok(Date.now() - t0 < 4000);
});
const WAN: TopoSpec = { dev: 'A pc 0 0;R1 router 0 0;R2 router 0 0;R3 router 0 0;B pc 0 0', wire: 'A R1:g0/0;R1:s0/0/0 R2:s0/0/0 serial;R2:s0/0/1 R3:s0/0/0 serial;R3:g0/0 B', cfg: { A: 'ip 192.168.1.10/24\ngw 192.168.1.1', B: 'ip 192.168.3.10/24\ngw 192.168.3.1', R1: 'int g0/0\nip add 192.168.1.1 255.255.255.0\nno sh\nint s0/0/0\nip add 10.0.12.1 255.255.255.252\nno sh', R2: 'int s0/0/0\nip add 10.0.12.2 255.255.255.252\nno sh\nint s0/0/1\nip add 10.0.23.1 255.255.255.252\nno sh', R3: 'int s0/0/0\nip add 10.0.23.2 255.255.255.252\nno sh\nint g0/0\nip add 192.168.3.1 255.255.255.0\nno sh' } };
test('rutas estáticas y camino de vuelta', () => {
  const n = net(WAN); const c = lab(n); assert.ok(!c.ping('A', 'B')); assert.match(c.why, /R1: No hay ninguna ruta/);
  apply(n, n.dev('R1'), 'ip route 192.168.3.0 255.255.255.0 10.0.12.2'); apply(n, n.dev('R2'), 'ip route 192.168.3.0 255.255.255.0 10.0.23.2');
  const d = lab(n); assert.ok(!d.ping('A', 'B')); assert.match(d.why, /R3: No hay ninguna ruta/);
  apply(n, n.dev('R3'), 'ip route 0.0.0.0 0.0.0.0 10.0.23.1'); apply(n, n.dev('R2'), 'ip route 192.168.1.0 255.255.255.0 10.0.12.1');
  ok(lab(n), lab(n).ping('A', 'B')); assert.match(type(n, 'A', 'tracert 192.168.3.10'), /1 .*192\.168\.1\.1\n +2 .*10\.0\.12\.2\n +3 .*10\.0\.23\.2\n +4 .*192\.168\.3\.10/);
  assert.match(type(n, 'R3', 'show ip route'), /S\* +0\.0\.0\.0\/0 \[1\/0\] via 10\.0\.23\.1/);
  assert.match(type(n, 'R1', 'traceroute 192.168.3.10'), /10\.0\.12\.2[^]*10\.0\.23\.2/);
});
test('RIP aprende, y olvida cuando cae un enlace', () => {
  const n = net(WAN); for (const r of ['R1', 'R2', 'R3']) apply(n, n.dev(r), 'router rip\nversion 2\nno auto\nnetwork 10.0.0.0\nnetwork 192.168.1.0\nnetwork 192.168.3.0');
  ok(lab(n), lab(n).ping('A', 'B')); n.run(40000); assert.match(type(n, 'R1', 'show ip route'), /R +192\.168\.3\.0\/24 \[120\/2\] via 10\.0\.12\.2/);
  apply(n, n.dev('R3'), 'int g0/0\nshutdown'); n.run(n.t + 2000); assert.doesNotMatch(type(n, 'R1', 'show ip route'), /192\.168\.3\.0/);
});
test('OSPF: vecinos, costo, falla y área equivocada', () => {
  const n = net(WAN); for (const r of ['R1', 'R2', 'R3']) apply(n, n.dev(r), 'router ospf 1\nnetwork 0.0.0.0 255.255.255.255 area 0');
  n.run(30000); assert.match(type(n, 'R2', 'show ip ospf neighbor'), /FULL[^]*FULL/); assert.match(type(n, 'R1', 'show ip route ospf'), /O +192\.168\.3\.0\/24 \[110\/129\] via 10\.0\.12\.2/);
  ok(lab(n), lab(n).ping('A', 'B'));
  perform(n, { wire: 'R1:g0/1 R3:g0/1 cross' }); apply(n, n.dev('R1'), 'int g0/1\nip add 10.0.13.1 255.255.255.252\nno sh'); apply(n, n.dev('R3'), 'int g0/1\nip add 10.0.13.2 255.255.255.252\nno sh');
  assert.deepEqual(lab(n).path('A', 'B'), ['192.168.1.1', '10.0.13.2', '192.168.3.10']); n.run(n.t + 20000);
  apply(n, n.dev('R3'), 'int g0/1\nshutdown'); n.run(n.t + 1000); assert.match(type(n, 'R1', 'show ip route'), /192\.168\.3\.0\/24 \[110\/129\] via 10\.0\.12\.2/);
  apply(n, n.dev('R2'), 'no router ospf 1\nrouter ospf 1\nnetwork 0.0.0.0 255.255.255.255 area 1'); assert.ok(!lab(n).ping('A', 'B'));
});
test('DHCP: router, exclusiones, relay y APIPA', () => {
  const n = net({ dev: 'R1 router 0 0;R2 router 0 0;S1 switch 0 0;A pc 0 0;B pc 0 0;C pc 0 0', wire: 'R1:g0/0 S1:g0/1;A S1:f0/1;B S1:f0/2;R1:g0/1 R2:g0/0 cross;C R2:g0/1', cfg: { A: 'ip dhcp', B: 'ip dhcp', C: 'ip dhcp', R1: 'int g0/0\nip add 192.168.1.1 255.255.255.0\nno sh\nint g0/1\nip add 10.0.0.1 255.255.255.252\nno sh\nip dhcp excluded-address 192.168.1.1 192.168.1.10\nip dhcp pool LAN\nnetwork 192.168.1.0 255.255.255.0\ndefault-router 192.168.1.1\ndns-server 8.8.8.8\nip dhcp pool LEJOS\nnetwork 192.168.2.0 255.255.255.0\ndefault-router 192.168.2.1\nip route 192.168.2.0 255.255.255.0 10.0.0.2', R2: 'int g0/0\nip add 10.0.0.2 255.255.255.252\nno sh\nint g0/1\nip add 192.168.2.1 255.255.255.0\nno sh\nip route 0.0.0.0 0.0.0.0 10.0.0.1' } });
  const c = lab(n); assert.deepEqual([c.ip('A'), c.ip('B')].sort(), ['192.168.1.11', '192.168.1.12']); assert.ok(c.ip('C')!.startsWith('169.254.')); assert.equal(c.dns('A'), '8.8.8.8');
  apply(n, n.dev('R2'), 'int g0/1\nip helper-address 10.0.0.1'); const d = lab(n); assert.equal(d.ip('C'), '192.168.2.2'); ok(d, d.ping('C', 'A'));
  n.run(5000); assert.match(type(n, 'R1', 'show ip dhcp binding'), /192\.168\.1\.11/); assert.match(type(n, 'A', 'ipconfig /all'), /192\.168\.1\.1[12]/); assert.match(type(n, 'A', 'ipconfig /release', 'ipconfig /renew'), /Dirección IPv4.*192\.168\.1\./);
});
test('NAT con sobrecarga, estático y router doméstico', () => {
  const n = net({ dev: 'H home 0 0;A pc 0 0;TEL phone 50 0;R router 0 0;WEB server 0 0', wire: 'A H:Ethernet1;H:Internet R:g0/0;R:g0/1 WEB', cfg: { H: 'wifi Casa clave123', A: 'ip dhcp', TEL: 'ip dhcp\nwifi Casa clave123', WEB: 'ip 203.0.113.10/24\ngw 203.0.113.1\nweb Hola mundo', R: 'int g0/0\nip add 198.51.100.1 255.255.255.0\nno sh\nint g0/1\nip add 203.0.113.1 255.255.255.0\nno sh\nip dhcp pool C\nnetwork 198.51.100.0 255.255.255.0\ndefault-router 198.51.100.1' } });
  const c = lab(n); ok(c, c.webOk('A', 'http://203.0.113.10', 'Hola')); ok(c, c.webOk('TEL', '203.0.113.10')); assert.ok(c.ip('TEL')!.startsWith('192.168.0.'));
  assert.ok(!c.ping('WEB', '192.168.0.100')); assert.ok(c.test.dev('H').rt.nat.length >= 2);
  apply(n, n.dev('A'), 'ip 192.168.0.50/24\ngw 192.168.0.1'); n.dev('H').g.http = { on: false, page: '' };
  perform(n, { add: 'SV server 0 0' }); perform(n, { wire: 'SV H:Ethernet2' }); apply(n, n.dev('SV'), 'ip 192.168.0.60/24\ngw 192.168.0.1\nweb Publicada'); apply(n, n.dev('H'), 'forward tcp 8080 192.168.0.60 80');
  const d = lab(n), pub = d.ip('H', 'Internet')!; ok(d, d.webOk('WEB', `http://${pub}:8080`, 'Publicada'));
  assert.ok(d.path('A', '203.0.113.10').includes('198.51.100.1'));
});
test('listas de acceso', () => {
  const n = net({ dev: 'A pc 0 0;B pc 0 0;R router 0 0;S server 0 0;SW switch 0 0', wire: 'A SW;B SW;SW:g0/1 R:g0/0;R:g0/1 S', cfg: { A: 'ip 10.0.0.1/24\ngw 10.0.0.254', B: 'ip 10.0.0.2/24\ngw 10.0.0.254', S: 'ip 10.0.1.1/24\ngw 10.0.1.254', R: 'int g0/0\nip add 10.0.0.254 255.255.255.0\nno sh\nint g0/1\nip add 10.0.1.254 255.255.255.0\nno sh\naccess-list 100 permit tcp host 10.0.0.1 any eq www\naccess-list 100 deny ip host 10.0.0.1 any\naccess-list 100 permit ip any any\nint g0/0\nip access-group 100 in' } });
  const c = lab(n); ok(c, c.webOk('A', '10.0.1.1')); assert.ok(!c.ping('A', 'S')); assert.match(c.why, /regla 20 lo niega/); ok(c, c.ping('B', 'S'));
  assert.match(type(n, 'A', 'ping 10.0.1.1'), /prohibida/); assert.match(type(n, 'R', 'show access-lists'), /20 deny ip host 10\.0\.0\.1 any \(\d+ matches\)/);
});
test('DNS, web, FTP, TCP rechazado y sin respuesta', () => {
  const n = net({ ...LAN, dev: LAN.dev + ';SRV server 500 300', wire: LAN.wire + ';SRV S1:f0/4', cfg: { ...LAN.cfg, PC1: 'ip 192.168.1.1/24\ndns 192.168.1.9', SRV: 'ip 192.168.1.9/24\ndnsd on\nrec www.red.test A 192.168.1.9\nrec red.test CNAME www.red.test\nweb Portada\nftp ana 123\nfile foto.jpg 50' } });
  const c = lab(n); ok(c, c.webOk('PC1', 'http://red.test', 'Portada')); assert.equal(c.name('PC1', 'nada.test'), null); assert.ok(!c.tcp('PC1', 'PC2', 80));
  const o = type(n, 'PC1', 'nslookup www.red.test', 'curl http://red.test/foto.jpg', 'ftp red.test', 'ana', '123', 'ls', 'get foto.jpg', 'quit', 'netstat'); assert.match(o, /51\d\d\d bytes en/); assert.match(o, /foto\.jpg \(50 KB\)/); assert.match(o, /Transferencia completa/); assert.doesNotMatch(o, /:\s123\n/);
});
test('IPv6: SLAAC, vecinos, rutas y vínculo local', () => {
  const n = net({ dev: 'A pc 0 0;B pc 0 0;R1 router 0 0;R2 router 0 0', wire: 'A R1:g0/0;R1:g0/1 R2:g0/1;R2:g0/0 B', cfg: { A: 'ip6 auto', B: 'ip6 2001:db8:2::10/64\ngw6 2001:db8:2::1', R1: 'ipv6 unicast-routing\nint g0/0\nipv6 address 2001:db8:1::1/64\nno sh\nint g0/1\nipv6 address 2001:db8:12::1/64\nno sh\nipv6 route 2001:db8:2::/64 2001:db8:12::2', R2: 'ipv6 unicast-routing\nint g0/0\nipv6 address 2001:db8:2::1/64\nno sh\nint g0/1\nipv6 address 2001:db8:12::2/64\nno sh\nipv6 route ::/0 2001:db8:12::1' } });
  const c = lab(n); assert.ok(c.ip6('A')!.startsWith('2001:db8:1:')); ok(c, c.ping('A', '2001:db8:2::10')); assert.equal(c.path('A', '2001:db8:2::10').length, 3);
  n.run(3000); type(n, 'A', 'ping 2001:db8:1::1'); assert.match(type(n, 'R1', 'show ipv6 neighbors', 'show ipv6 route'), /2001:db8:1:.*Gi0\/0[^]*S +2001:db8:2::\/64/);
  apply(n, n.dev('R1'), 'no ipv6 unicast-routing'); assert.ok(!lab(n).ping('A', '2001:db8:2::10'));
});
test('fragmentación y DF', () => {
  const n = net(WAN); for (const r of ['R1', 'R2', 'R3']) apply(n, n.dev(r), 'router ospf 1\nnetwork 0.0.0.0 255.255.255.255 area 0'); apply(n, n.dev('R2'), 'int s0/0/1\nip mtu 600');
  const c = lab(n); ok(c, c.ping('A', 'B', { size: 1400 })); assert.ok(!c.ping('A', 'B', { size: 1400, df: true })); assert.match(c.why, /no se puede fragmentar/);
  n.run(40000); assert.match(type(n, 'A', 'ping -f -l 1400 192.168.3.10'), /Es necesario fragmentar/);
});
test('ancho de banda y retardo reales', () => {
  const n = net(WAN); apply(n, n.dev('R1'), 'int s0/0/0\nclock rate 64000\nip route 0.0.0.0 0.0.0.0 10.0.12.2'); apply(n, n.dev('R2'), 'ip route 192.168.1.0 255.255.255.0 10.0.12.1');
  const ms = lab(n).ms('A', '10.0.12.2', 972); assert.ok(Math.abs(ms - 252) < 4, String(ms)); // 2 × 1008 bytes a 64 kbps
});
test('seguridad de puerto', () => {
  const n = net(LAN); apply(n, n.dev('S1'), 'int f0/1\nswitchport mode access\nswitchport port-security\nswitchport port-security mac-address 0200.0000.0001');
  assert.ok(!lab(n).ping('PC1', 'PC2')); n.run(2000); assert.ok(n.dev('S1').ifs[0].rt!.errd); assert.match(type(n, 'S1', 'show port-security interface f0/1'), /Secure-shutdown/);
  apply(n, n.dev('S1'), 'int f0/1\nno switchport port-security\nshutdown\nno shutdown'); ok(lab(n), lab(n).ping('PC1', 'PC2'));
});
test('telnet, SSH y claves', () => {
  const n = net({ dev: 'A pc 0 0;R1 router 0 0', wire: 'A R1:g0/0', cfg: { A: 'ip 10.0.0.2/24', R1: 'enable secret clase\nint g0/0\nip add 10.0.0.1 255.255.255.0\nno sh' } });
  assert.match(type(n, 'A', 'telnet 10.0.0.1'), /Password required, but none set/);
  apply(n, n.dev('R1'), 'line vty 0 4\npassword cisco\nlogin');
  const o = type(n, 'A', 'telnet 10.0.0.1', 'cisco', 'enable', 'clase', 'show ip int brief', 'conf t', 'hostname Borde', 'end', 'exit'); assert.match(o, /R1>/); assert.match(o, /GigabitEthernet0\/0 +10\.0\.0\.1/); assert.match(o, /Borde#/); assert.doesNotMatch(o, /clase/); assert.match(o, /closed/);
  apply(n, n.dev('Borde'), 'ip domain-name red.test\nusername ana secret abc\ncrypto key generate rsa general-keys modulus 1024\nline vty 0 15\nlogin local\ntransport input ssh');
  assert.match(type(n, 'A', 'telnet 10.0.0.1'), /refused/); assert.match(type(n, 'A', 'ssh -l ana 10.0.0.1', 'abc', 'exit'), /Borde>/); assert.match(type(n, 'A', 'ssh -l ana 10.0.0.1', 'mala'), /failed/);
});
test('CLI: abreviaturas, errores, ayuda, guardado y reinicio', () => {
  const n = net({ dev: 'R1 router 0 0' });
  const o = type(n, 'R1', 'sh ip int br', 'conf t', 'en', 'conf t', 'int g0/9', 'int g0/0', 'ip address 10.0.0.1', 'ip address 10.0.0.0 255.255.255.0', 'ip add 10.0.0.1 255.255.255.0', 'no shut', 'int g0/1', 'ip add 10.0.0.9 255.255.255.0', 'hostname Norte', 'foo', 'router eigrp 1', 'do sh run | include hostname');
  assert.match(o, /Invalid input/); assert.match(o, /Invalid interface/); assert.match(o, /Incomplete command/); assert.match(o, /Bad mask/); assert.match(o, /overlaps with GigabitEthernet0\/0/); assert.match(o, /no incluye esa función/); assert.match(o, /\nhostname Norte\n/);
  const c = new Cli(n, n.dev('Norte')); assert.equal(c.complete('ena'), 'enable '); c.mode = 'priv'; assert.ok(c.opts('show ip ').some(x => x.word === 'route')); assert.ok(c.opts('c').some(x => x.word === 'configure')); c.input('s'); assert.match(c.buf, /Ambiguous|Invalid|Incomplete/);
  type(n, 'Norte', 'en', 'copy run start', ''); apply(n, n.dev('Norte'), 'hostname Sur'); type(n, 'Sur', 'en', 'reload', ''); assert.ok(n.has('Norte')); assert.equal(n.dev('Norte').ifs[0].ip, '10.0.0.1');
});
test('la configuración escrita se puede volver a cargar', () => {
  const src: TopoSpec = { dev: 'R1 router 0 0;S1 switch 0 0;M l3switch 0 0', cfg: {
    R1: 'service password-encryption\nenable password hola\nip domain-name x.y\nusername ana secret z\nipv6 unicast-routing\nint g0/0\ndesc hacia LAN\nip add 10.0.0.1 255.255.255.0\nip nat inside\nip helper-address 1.2.3.4\nno sh\nint g0/1.10\nencap dot1q 10\nip add 10.0.1.1 255.255.255.0\nint lo0\nip add 1.1.1.1 255.255.255.255\nint g0/2\nip add dhcp\nip nat outside\nipv6 address 2001:db8::1/64\nip access-group FILTRO in\nip dhcp excluded-address 10.0.0.1 10.0.0.9\nip dhcp pool A\nnetwork 10.0.0.0 255.255.255.0\ndefault-router 10.0.0.1\nrouter rip\nversion 2\nno auto-summary\nnetwork 10.0.0.0\nrouter ospf 1\nrouter-id 1.1.1.1\nnetwork 10.0.0.0 0.0.0.255 area 0\npassive-interface g0/0\nip route 0.0.0.0 0.0.0.0 g0/2\nip route 9.0.0.0 255.0.0.0 10.0.0.7 200\nipv6 route ::/0 2001:db8::2\naccess-list 1 permit 10.0.0.0 0.0.0.255\nip access-list extended FILTRO\npermit tcp any host 5.5.5.5 eq www\npermit tcp any any established\ndeny icmp any any echo\nip nat inside source list 1 interface g0/2 overload\nip nat inside source static tcp 10.0.0.5 80 6.6.6.6 8080\nbanner motd #Solo personal#\nline vty 0 4\npassword abc\nlogin\ntransport input ssh',
    S1: 'vlan 10\nname VENTAS\nvlan 20\nint range f0/1-3\nswitchport mode access\nswitchport access vlan 10\nint f0/1\nswitchport port-security\nswitchport port-security max 2\nswitchport port-security mac-address sticky\nint g0/1\nswitchport mode trunk\nswitchport trunk native vlan 20\nswitchport trunk allowed vlan 10,20\nspanning-tree vlan 10 root primary\nint vlan 1\nip add 10.0.0.3 255.255.255.0\nno shut\nip default-gateway 10.0.0.1', M: 'ip routing\nvlan 5\nint vlan 5\nip add 10.5.0.1 255.255.255.0\nint g0/1\nno switchport\nip add 10.6.0.1 255.255.255.0' } };
  const a = net(src);
  for (const [name, kind] of [['R1', 'router'], ['S1', 'switch'], ['M', 'l3switch']]) { const t = runCfg(a.dev(name)), b = net({ dev: `X ${kind} 0 0` }); assert.deepEqual(configure(b, b.dev('X'), t), []); assert.equal(runCfg(b.dev(name)), t); }
});
test('conflicto de IP, dúplex y Wi-Fi', () => {
  const n = net(LAN); apply(n, n.dev('PC3'), 'ip 192.168.1.1/24'); n.run(50); assert.match(type(n, 'PC3', 'ipconfig'), /Conflicto/);
  const m = net(LAN); apply(m, m.dev('PC1'), 'duplex half'); type(m, 'PC1', 'ping -n 12 192.168.1.2'); assert.ok(m.dev('PC1').ifs[0].rt!.drop + m.dev('S1').ifs[0].rt!.drop > 0);
  const w = net({ dev: 'AP ap 0 0;S switch 0 0;T phone 100 0;P pc 0 0', wire: 'AP S;P S', cfg: { AP: 'wifi Oficina secreto1 6', T: 'ip 10.0.0.1/24\nwifi Oficina mala', P: 'ip 10.0.0.2/24' } });
  assert.match(w.dev('T').ifs[0].rt!.why, /clave/); apply(w, w.dev('T'), 'wifi Oficina secreto1'); ok(lab(w), lab(w).ping('T', 'P')); perform(w, { on: 'T', move: [900, 0] }); assert.match(w.dev('T').ifs[0].rt!.why, /alcance/);
});
test('modo paso a paso y guardado', () => {
  const n = net(LAN); n.rec = true; n.run(100); n.evs = []; const s = new Shell(n, n.dev('PC1')); s.input('ping -n 1 192.168.1.2'); const seen: string[] = [];
  for (let k = 0; k < 12; k++) { const e = n.step(x => x.from !== x.to); if (e) seen.push(`${e.proto}:${n.devs.get(e.to)!.g.name}`); }
  assert.deepEqual(seen.slice(0, 5), ['ARP:S1', 'ARP:PC2', 'ARP:PC3', 'ARP:S1', 'ARP:PC1']); assert.ok(seen.includes('ICMP:PC2'));
  assert.deepEqual(Net.from(n.save()).save(), n.save());
});
test('una descarga usa todo el enlace y cierra sin reenvíos', () => {
  const n = net({ dev: 'S1 switch 0 0;A pc 0 0;B pc 0 0;SRV server 0 0', wire: 'A S1;B S1;SRV S1', cfg: { A: 'ip 10.0.0.1/24', B: 'ip 10.0.0.2/24\nspeed 10', SRV: 'ip 10.0.0.9/24\nweb x\nfile v.bin 600' } });
  const c = lab(n), a = c.web('A', 'http://10.0.0.9/v.bin').ms!, b = c.web('B', 'http://10.0.0.9/v.bin').ms!;
  assert.ok(a > 48 && a < 65, 'A ' + a); assert.ok(b > 480 && b < 600, 'B ' + b); // 614 KB a 100 y a 10 Mbps
});
test('IPv6: la misma dirección fe80 en dos enlaces son vecinos distintos', () => {
  const r = (a: string, b: string, x: string) => `ipv6 unicast-routing\nint g0/0\nipv6 address 2001:db8:${a}::1/64\nipv6 address fe80::1 link-local\nno sh\nint ${x}\nipv6 address fe80::2 link-local\nno sh\nipv6 route ::/0 ${x} fe80::1`;
  const n = net({ dev: 'H router 0 0;R1 router 0 0;R2 router 0 0;A pc 0 0;B pc 0 0', wire: 'H:g0/1 R1:g0/1;H:g0/2 R2:g0/2;R1:g0/0 A;R2:g0/0 B', cfg: { A: 'ip6 auto', B: 'ip6 auto', R1: r('1', '2', 'g0/1'), R2: r('2', '1', 'g0/2'),
    H: 'ipv6 unicast-routing\nint g0/1\nipv6 address fe80::1 link-local\nno sh\nint g0/2\nipv6 address fe80::1 link-local\nno sh\nipv6 route 2001:db8:1::/64 g0/1 fe80::2\nipv6 route 2001:db8:2::/64 g0/2 fe80::2' } });
  n.run(3000); const c = lab(n); c.ping('A', c.ip6('B')!); ok(c, c.ping('A', c.ip6('B')!)); ok(c, c.ping('B', c.ip6('A')!));
  type(n, 'A', 'ping ' + c.ip6('B')); assert.equal(type(n, 'H', 'show ipv6 neighbors').match(/^fe80::2 .*Gi0\/[12]/gm)?.length, 2);
});
test('la caché de vecinos IPv6 se ve y se borra aparte de la tabla ARP', () => {
  const n = net({ dev: 'S1 switch 0 0;PC1 pc 0 0;PC2 pc 0 0;R1 router 0 0;SRV server 0 0', wire: 'PC1 S1;PC2 S1;R1:g0/0 S1;R1:g0/1 SRV', cfg: { PC1: 'ip 10.0.0.1/24\nip6 2001:db8:1::a/64\ngw6 fe80::1', PC2: 'ip 10.0.0.2/24\nip6 2001:db8:1::b/64\ngw6 fe80::1', SRV: 'ip6 2001:db8:2::5/64\ngw6 fe80::1',
    R1: 'ipv6 unicast-routing\nint g0/0\nip add 10.0.0.254 255.255.255.0\nipv6 address 2001:db8:1::1/64\nipv6 address fe80::1 link-local\nno sh\nint g0/1\nipv6 address 2001:db8:2::1/64\nipv6 address fe80::1 link-local\nno sh' } });
  n.run(3000); for (const a of ['2001:db8:1::b', '2001:db8:2::5', '10.0.0.2', '10.0.0.254']) type(n, 'PC1', 'ping ' + a);
  const show = 'netsh interface ipv6 show neighbors', t = type(n, 'PC1', show);
  assert.match(t, /2001:db8:1::b/); assert.match(t, /fe80::1/); assert.doesNotMatch(t, /2001:db8:2::5/); assert.match(type(n, 'PC2', show), /2001:db8:1::a/);
  type(n, 'PC1', 'netsh interface ipv6 delete neighbors'); assert.doesNotMatch(type(n, 'PC1', show), /2001:db8:1::b/); assert.match(type(n, 'PC1', 'arp -a'), /10\.0\.0\.2/);
  type(n, 'R1', 'enable', 'clear arp-cache'); assert.doesNotMatch(type(n, 'R1', 'show ip arp'), /10\.0\.0\.1 /); assert.match(type(n, 'R1', 'show ipv6 neighbors'), /2001:db8:2::5/i);
  type(n, 'R1', 'enable', 'clear ipv6 neighbors'); assert.doesNotMatch(type(n, 'R1', 'show ipv6 neighbors'), /2001:db8:2::5/i);
});
test('reload informa el arranque y show flash: lista la imagen', () => {
  const n = net({ dev: 'S1 switch 0 0' }), r = type(n, 'S1', 'enable', 'show flash:', 'conf t', 'hostname S9', 'end', 'reload', ''); assert.match(r, /sistema-switch\.bin/); assert.match(r, /NVRAM está vacía/); assert.throws(() => n.dev('S9'));
  const m = net({ dev: 'S1 switch 0 0' }), s = type(m, 'S1', 'enable', 'conf t', 'hostname S9', 'end', 'write', 'reload', ''); assert.match(s, /configuración guardada/); assert.equal(m.dev('S9').startup?.g.name, 'S9');
});
test('un puerto dañado no da enlace, ni al reiniciar, y sí al mover el cable', () => {
  const n = net({ dev: 'S1 switch 0 0;S2 switch 100 0', wire: 'S1:g0/1 S2:g0/1', broken: ['S1:g0/1'] }), up = (d: string, i: string) => n.dev(d).ifs.find(x => x.n === i)!.rt!.up;
  assert.equal(up('S1', 'GigabitEthernet0/1'), false); assert.match(type(n, 'S1', 'enable', 'show interfaces status'), /Gi0\/1\s+notconnect/);
  type(n, 'S1', 'enable', 'conf t', 'hostname S1', 'end', 'write', 'reload', ''); assert.equal(up('S1', 'GigabitEthernet0/1'), false);
  perform(n, { unwire: 'S1:g0/1' }); perform(n, { wire: 'S1:g0/2 S2:g0/1' }); assert.equal(up('S2', 'GigabitEthernet0/1'), true);
});
test('netstat -a muestra los puertos a la escucha y tracert acepta -d y -h', () => {
  const n = net({ dev: 'PC1 pc 0 0;R1 router 100 0;SRV server 200 0', wire: 'PC1 R1:g0/0;R1:g0/1 SRV', cfg: { PC1: 'ip 10.0.1.2/24\ngw 10.0.1.1', SRV: 'ip 10.0.2.2/24\ngw 10.0.2.1\nweb hola\ndnsd on', R1: 'int g0/0\nip address 10.0.1.1 255.255.255.0\nno shutdown\nint g0/1\nip address 10.0.2.1 255.255.255.0\nno shutdown' } });
  const a = type(n, 'SRV', 'netstat -a'); assert.match(a, /0\.0\.0\.0:80.*LISTENING/); assert.match(a, /UDP\s+0\.0\.0\.0:53/); assert.doesNotMatch(type(n, 'SRV', 'netstat'), /LISTENING/);
  assert.match(type(n, 'PC1', 'tracert -d 10.0.2.2'), /10\.0\.2\.2\n/); const h = type(n, 'PC1', 'tracert -h 1 10.0.2.2'); assert.match(h, /máximo de 1 saltos/); assert.doesNotMatch(h, /\n\s+2 /);
});
test('un router doméstico contesta DHCP antes que un router Cisco, que primero comprueba la dirección', async () => {
  const { LABS } = await import('../src/app/sim/labs/m207');
  const n = Net.from(build(LABS[2].topo)); n.run(5000);
  for (const x of ['ANA', 'LEO']) assert.match(n.dev(x).ifs[0].rt!.ip!, /^192\.168\.0\./);
});
