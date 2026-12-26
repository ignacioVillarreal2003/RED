import { macIos } from './addr';
import type { IconName } from '../../ui/icons';

/** Modelo de datos del simulador. Todo lo que no se llame `rt` se guarda; `rt` es estado de ejecución y se reconstruye. */

export type Kind = 'router' | 'switch' | 'l3switch' | 'hub' | 'ap' | 'home' | 'modem' | 'isp' | 'pc' | 'laptop' | 'phone' | 'server' | 'printer';
export type Cable = 'straight' | 'cross' | 'fiber' | 'serial' | 'coax' | 'wifi';
export type Media = 'cu' | 'fo' | 'ser' | 'coax' | 'air';

export interface Wifi { ssid: string; pass: string; ch?: number; on?: boolean }
export interface PortSec { max: number; viol: 'shutdown' | 'restrict' | 'protect'; sticky?: boolean; macs: string[] }
export interface Iface {
  n: string;
  t: 'eth' | 'ser' | 'coax' | 'wlan' | 'svi' | 'sub' | 'loop';
  mac: string;
  on: boolean;
  /** Puerto con una falla de hardware: no da enlace con ningún cable. */
  broken?: boolean;
  desc?: string;
  // capa 3
  ip?: string; len?: number; dhcp?: boolean;
  v6?: boolean; ip6?: { a: string; len: number }[]; ll?: string; auto6?: boolean;
  mtu?: number; helper?: string; nat?: 'inside' | 'outside'; aclIn?: string; aclOut?: string; cost?: number;
  // capa 2
  sw?: boolean; mode?: 'access' | 'trunk' | 'dynamic auto' | 'dynamic desirable'; vlan?: number; native?: number; allow?: string; sec?: PortSec; fast?: boolean; stpCost?: number;
  // subinterfaz
  tag?: number; nativeTag?: boolean;
  // capa física
  speed?: number; duplex?: 'full' | 'half'; clock?: number; bw?: number; wifi?: Wifi;
  rt?: IfRt;
}
export interface IfRt {
  up: boolean; phys: boolean; why: string; blk: Set<number>; busy: [number, number]; errd?: boolean;
  ip?: string; len?: number; gw?: string; dns?: string; lease?: number; slaac?: { a: string; len: number }[]; gw6?: string;
  seen?: string; dup?: string; sec?: Set<string>; viol?: number; inp: number; out: number; drop: number; trunk?: boolean; n?: number;
}
export interface Rule { act: 'permit' | 'deny'; p: string; src: string; sw: string; dst: string; dw: string; sop?: string; sp?: number[]; dop?: string; dp?: number[]; est?: boolean; icmp?: string; hits?: number }
export interface Acl { ext: boolean; rules: Rule[] }
export interface Pool { name: string; net?: string; len?: number; gw?: string; dns?: string; from?: string; max?: number; domain?: string }
export interface Static { net: string; len: number; via?: string; ifn?: string; ad: number }
export interface Line { pass?: string; login?: 'pass' | 'local' | 'no'; tr?: string }
export interface Global {
  name: string;
  routing?: boolean; routing6?: boolean; gw?: string; gw6?: string; dns?: string; autoDns?: boolean;
  vlans?: Record<number, string>; statics?: Static[]; acls?: Record<string, Acl>; pools?: Pool[]; excluded?: [string, string][];
  natOver?: { acl: string; ifn?: string; pool?: string; over?: boolean }[]; natPools?: Record<string, [string, string]>; natStatic?: { il: string; ig: string; p?: string; ilp?: number; igp?: number }[];
  rip?: { nets: string[]; passive: string[]; def?: boolean; auto?: boolean };
  ospf?: { pid: number; rid?: string; nets: { net: string; wild: string; area: number }[]; passive: string[]; def?: boolean };
  stp?: Record<number, number>; stpOff?: number[]; arp?: Record<string, string>; hosts?: Record<string, string>; nameServer?: string; lookup?: boolean;
  secret?: string; enPass?: string; users?: Record<string, string>; vty?: Line; con?: Line; domain?: string; rsa?: number; banner?: string; crypt?: boolean;
  http?: { on: boolean; page: string; https?: boolean }; ftp?: { on: boolean; user: string; pass: string; files: Record<string, number> };
  dnsd?: { on: boolean; recs: { n: string; t: 'A' | 'AAAA' | 'CNAME'; v: string }[]; fwd?: string }; dhcpd?: boolean;
}
export interface Dev { id: string; kind: Kind; x: number; y: number; on: boolean; g: Global; ifs: Iface[]; startup?: { g: Global; ifs: Iface[] }; rt?: any }
export interface End { d: string; i: string }
export interface Link { id: string; c: Cable; a: End; b: End; len?: number }
export interface Note { id: string; x: number; y: number; text: string }
export interface Topo { v: 1; devs: Dev[]; links: Link[]; notes: Note[]; seq: number }

export interface Spec { label: string; prefix: string; icon: IconName; group: 'Red' | 'Equipos' | 'Inalámbrico y hogar'; hint: string; ios?: boolean; host?: boolean; sw?: boolean; l3?: boolean; mdix?: boolean; ports: [string, Iface['t'], number?][] }
const rng = (p: string, a: number, b: number, t: Iface['t'] = 'eth'): [string, Iface['t']][] => Array.from({ length: b - a + 1 }, (_, i) => [p + (a + i), t]);

export const SPEC: Record<Kind, Spec> = {
  router: { label: 'Router', prefix: 'R', icon: 'router', group: 'Red', hint: 'Une redes distintas. Se configura por terminal.', ios: true, l3: true, ports: [...rng('GigabitEthernet0/', 0, 2), ...rng('Serial0/0/', 0, 1, 'ser')] },
  switch: { label: 'Switch', prefix: 'S', icon: 'switch', group: 'Red', hint: '24 puertos y 2 enlaces rápidos. Admite VLAN y STP.', ios: true, sw: true, mdix: true, ports: [...rng('FastEthernet0/', 1, 24), ...rng('GigabitEthernet0/', 1, 2)] },
  l3switch: { label: 'Switch capa 3', prefix: 'MS', icon: 'stack', group: 'Red', hint: 'Un switch que también enruta entre sus VLAN.', ios: true, sw: true, l3: true, mdix: true, ports: [...rng('GigabitEthernet0/', 1, 12)] },
  hub: { label: 'Hub', prefix: 'H', icon: 'split', group: 'Red', hint: 'Repite todo por todos sus puertos.', ports: rng('Ethernet', 0, 5) },
  pc: { label: 'PC', prefix: 'PC', icon: 'pc', group: 'Equipos', hint: 'Computadora con consola y navegador.', host: true, ports: [['FastEthernet0', 'eth']] },
  laptop: { label: 'Notebook', prefix: 'NB', icon: 'laptop', group: 'Equipos', hint: 'Con cable o por Wi-Fi.', host: true, ports: [['FastEthernet0', 'eth'], ['Wireless0', 'wlan']] },
  server: { label: 'Servidor', prefix: 'SRV', icon: 'server', group: 'Equipos', hint: 'Web, DNS, DHCP y FTP.', host: true, ports: [['FastEthernet0', 'eth']] },
  printer: { label: 'Impresora', prefix: 'IMP', icon: 'printer', group: 'Equipos', hint: 'Un equipo de red con dirección propia.', host: true, ports: [['FastEthernet0', 'eth']] },
  phone: { label: 'Teléfono', prefix: 'TEL', icon: 'phone', group: 'Inalámbrico y hogar', hint: 'Solo Wi-Fi.', host: true, ports: [['Wireless0', 'wlan']] },
  ap: { label: 'Punto de acceso', prefix: 'AP', icon: 'ap', group: 'Inalámbrico y hogar', hint: 'Une equipos Wi-Fi a la red con cable.', sw: true, mdix: true, ports: [['GigabitEthernet0', 'eth'], ['Radio0', 'wlan']] },
  home: { label: 'Router doméstico', prefix: 'HR', icon: 'house', group: 'Inalámbrico y hogar', hint: 'Router, switch, Wi-Fi, DHCP y NAT en una caja.', sw: true, l3: true, mdix: true, ports: [['Internet', 'eth'], ...rng('Ethernet', 1, 4), ['Wireless0', 'wlan']] },
  modem: { label: 'Módem de cable', prefix: 'MOD', icon: 'modem', group: 'Inalámbrico y hogar', hint: 'Convierte entre coaxial y Ethernet.', sw: true, mdix: true, ports: [['Coaxial0', 'coax'], ['Ethernet0', 'eth']] },
  isp: { label: 'Central del proveedor', prefix: 'ISP', icon: 'isp', group: 'Inalámbrico y hogar', hint: 'Reúne los cables coaxiales de los clientes.', sw: true, mdix: true, ports: [...rng('Coaxial', 0, 3, 'coax'), ['GigabitEthernet0', 'eth']] },
};

export const CABLES: Record<Exclude<Cable, 'wifi'>, { label: string; hint: string; media: Media; max: number }> = {
  straight: { label: 'Cobre directo', hint: 'Une equipos distintos: PC con switch, switch con router.', media: 'cu', max: 100 },
  cross: { label: 'Cobre cruzado', hint: 'Une equipos parecidos: PC con PC, PC con router, router con router.', media: 'cu', max: 100 },
  fiber: { label: 'Fibra óptica', hint: 'Distancias largas. Solo en puertos Gigabit que la admiten.', media: 'fo', max: 10000 },
  serial: { label: 'Serial', hint: 'Une routers a distancia. El primer extremo marca el reloj (DCE).', media: 'ser', max: 1e7 },
  coax: { label: 'Coaxial', hint: 'Del módem a la central del proveedor.', media: 'coax', max: 2000 },
};
export const RANGE = 260;

/** Medios que admite un puerto. Los Gigabit de routers y switches aceptan cobre o fibra. */
export function mediaOf(d: Dev, i: Iface): Media[] {
  if (i.t === 'ser') return ['ser'];
  if (i.t === 'coax') return ['coax'];
  if (i.t === 'wlan') return ['air'];
  if (i.t !== 'eth') return [];
  const combo = (d.kind === 'switch' && i.n.startsWith('Gig')) || (d.kind === 'router' && i.n.endsWith('/2')) || (d.kind === 'l3switch' && +i.n.split('/')[1] > 8);
  return combo ? ['cu', 'fo'] : ['cu'];
}
export const maxSpeed = (i: Iface) => (i.t === 'ser' ? (i.clock ?? 1544000) / 1e6 : i.t === 'wlan' ? 54 : i.t === 'coax' ? 100 : /^(Gig|Internet|Vlan|Loop)/.test(i.n) ? 1000 : 100);
/** «GigabitEthernet0/1» → «Gi0/1». */
export const short = (n: string) => n.replace('GigabitEthernet', 'Gi').replace('FastEthernet', 'Fa').replace('Serial', 'Se').replace('Loopback', 'Lo').replace('Vlan', 'Vl').replace('Coaxial', 'Cx').replace('Wireless', 'Wi').replace(/^Ethernet/, 'Eth');

const DEFAULT_PAGE = 'Bienvenido. Este servidor web funciona.';
export function newDev(kind: Kind, id: string, name: string, x: number, y: number, seq: number): Dev {
  const s = SPEC[kind];
  const mac = (k: number) => '02' + (0x4200000000 + seq * 256 + k).toString(16).padStart(10, '0');
  const ifs: Iface[] = s.ports.map(([n, t], k) => ({
    n, t, mac: mac(k), on: kind !== 'router',
    ...(s.sw && !(kind === 'home' && n === 'Internet') ? { sw: true, vlan: 1, ...(s.ios ? { mode: 'dynamic auto' as const } : { mode: 'access' as const }) } : {}),
    ...(t === 'wlan' ? { wifi: { ssid: kind === 'ap' || kind === 'home' ? 'Red-' + name : '', pass: '', ch: 1, on: true } } : {}),
    ...(s.host ? { auto6: false } : {}),
  }));
  const g: Global = { name };
  if (s.sw) g.vlans = { 1: 'default' };
  if (s.ios && s.sw) ifs.push({ n: 'Vlan1', t: 'svi', mac: mac(200), on: false, vlan: 1 });
  if (kind === 'router') g.routing = true;
  if (kind === 'home') {
    g.routing = true; g.dhcpd = true;
    ifs[0].nat = 'outside'; ifs[0].dhcp = true;
    ifs.push({ n: 'Vlan1', t: 'svi', mac: mac(200), on: true, vlan: 1, ip: '192.168.0.1', len: 24, nat: 'inside' });
    g.acls = { 1: { ext: false, rules: [{ act: 'permit', p: 'ip', src: '0.0.0.0', sw: '255.255.255.255', dst: '0.0.0.0', dw: '255.255.255.255' }] } };
    g.natOver = [{ acl: '1', ifn: 'Internet' }];
    g.pools = [{ name: 'LAN', net: '192.168.0.0', len: 24, gw: '192.168.0.1', dns: '192.168.0.1', from: '192.168.0.100', max: 50 }];
    g.dnsd = { on: true, recs: [] };
  }
  if (kind === 'server') {
    g.http = { on: true, page: DEFAULT_PAGE }; g.dnsd = { on: false, recs: [] }; g.dhcpd = false; g.pools = [];
    g.ftp = { on: false, user: 'cisco', pass: 'cisco', files: { 'manual.txt': 20 } };
  }
  return { id, kind, x, y, on: true, g, ifs };
}

// ---------- Mensajes ----------
export interface Arp { op: 1 | 2; smac: string; sip: string; tmac: string; tip: string }
export type L4 =
  | { k: 'icmp'; type: string; id?: number; seq?: number; code?: string; orig?: Pkt; mtu?: number; target?: string; mac?: string; pre?: { a: string; len: number }[]; reply?: boolean }
  | { k: 'udp'; sp: number; dp: number; app: string; d: any; len: number }
  | { k: 'tcp'; sp: number; dp: number; seq: number; ack: number; fl: string; len: number; d: string; app?: string }
  | { k: 'ospf'; type: 'hello' | 'lsu'; rid: string; area: number; d: any; len: number };
export interface Pkt { v: 4 | 6; src: string; dst: string; ttl: number; id: number; df?: boolean; off?: number; mf?: boolean; size: number; b: L4; tag: number }
export interface Frame { src: string; dst: string; vlan?: number; arp?: Arp; ip?: Pkt; size: number; tag: number }
export interface Flight { id: number; link: string; from: string; to: string; t0: number; t1: number; f: Frame; proto: string }
export interface Ev { id: number; t: number; from: string; to: string; inn: string; f: Frame; proto: string; info: string; notes: string[]; drop?: boolean; done?: boolean }

export function protoOf(f: Frame): string {
  if (f.arp) return 'ARP';
  const b = f.ip!.b;
  if (b.k === 'icmp') return f.ip!.v === 6 ? (['ns', 'na', 'rs', 'ra'].includes(b.type) ? 'NDP' : 'ICMPv6') : 'ICMP';
  if (b.k === 'udp') return b.app;
  if (b.k === 'tcp') return b.len && b.app ? b.app : 'TCP';
  return 'OSPF';
}
const ICMP: Record<string, string> = { echo: 'Solicitud de eco', reply: 'Respuesta de eco', ttl: 'Tiempo excedido', unreach: 'Destino inalcanzable', ns: 'Solicitud de vecino', na: 'Anuncio de vecino', rs: 'Solicitud de router', ra: 'Anuncio de router' };
export const icmpName = (t: string) => ICMP[t] ?? t;
export function infoOf(f: Frame): string {
  if (f.arp) return f.arp.op === 1 ? (f.arp.sip === f.arp.tip ? `Anuncio: ${f.arp.sip} es mía` : `¿Quién tiene ${f.arp.tip}?`) : `${f.arp.sip} está en ${macIos(f.arp.smac)}`;
  const p = f.ip!, b = p.b, frag = p.mf || p.off ? ` · fragmento desde ${p.off ?? 0}` : '';
  if (b.k === 'icmp') return `${icmpName(b.type)}${b.type === 'ns' || b.type === 'na' ? ' ' + b.target : ` ${p.src} → ${p.dst}`}${frag}`;
  if (b.k === 'udp') return `${b.app} ${describe(b.app, b.d)}${frag}`;
  if (b.k === 'tcp') return `${b.sp} → ${b.dp} [${b.fl}] Seq=${b.seq} Ack=${b.ack} Len=${b.len}`;
  return b.type === 'hello' ? `Saludo de ${b.rid}` : `Estado de enlaces de ${b.d.map((l: any) => l.rid).join(', ')}`;
}
function describe(app: string, d: any): string {
  if (app === 'DHCP') return `${d.op}${d.yi ? ' ' + d.yi : ''}`;
  if (app === 'DNS') return d.ans === undefined ? `¿${d.q}? (${d.t})` : d.ans ? `${d.q} es ${d.ans}` : `${d.q} no existe`;
  if (app === 'RIP') return `${d.length} rutas`;
  return '';
}
