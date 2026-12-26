import { inNet, netOf, num, wildMatch } from './addr';
import { Dev, Iface, L4, Pkt, SPEC, maxSpeed } from './model';
import type { Net } from './net';
import { Route, a4, ra, routes, routes4, send } from './ip';

/** Enrutamiento dinámico: RIP versión 2 y OSPF. Los equipos solo saben lo que otros les cuentan con paquetes. */

const classLen = (a: string) => { const n = +a.split('.')[0]; return n < 128 ? 8 : n < 192 ? 16 : 24; };
export const major = (a: string) => netOf(a, classLen(a));
const pair = (d: Dev, i: string) => d.ifs.find(x => x.n === i);

export function hookRouting(net: Net, all: Dev[], was: Map<Iface, boolean>) {
  for (const d of all) {
    if (!SPEC[d.kind].l3 || d.kind === 'home') continue;
    const r = d.rt, flap = d.ifs.some(i => was.get(i) !== i.rt!.up);
    // Anuncios de router IPv6
    if (d.g.routing6 && !r.raOn) { r.raOn = true; net.every(200000, d, () => { if (d.g.routing6) for (const i of d.ifs) if (i.rt?.up && i.ip6?.length && i.t !== 'loop') ra(net, d, i); }, 50); }
    // RIP
    if (d.g.rip && routes4(d)) {
      if (!r.ripOn) { r.ripOn = true; net.every(30000, d, () => { if (d.g.rip) { age(net, d); update(net, d); } }, 200 + (net.id() % 97)); }
      const now = new Map(ripOwn(d).map(c => [c.net + '/' + c.len, c])), old: Map<string, any> = r.ripC ?? new Map(); let ch = false;
      for (const [k, c] of old) if (!now.has(k)) { r.rip.set(k, { ...c, via: '', m: 16, t: net.t }); ch = true; }
      for (const k of now.keys()) if (!old.has(k)) { r.rip.delete(k); ch = true; }
      for (const x of r.rip.values()) if (x.m < 16 && !pair(d, x.ifn)?.rt!.up) { x.m = 16; x.t = net.t; ch = true; }
      r.ripC = now;
      const sig = JSON.stringify(d.g.rip); if (sig !== r.ripSig) { r.ripSig = sig; ch = true; }
      if (ch) trigger(net, d);
    } else { r.rip.clear(); r.ripC = undefined; r.ripSig = ''; }
    // OSPF
    if (d.g.ospf && routes4(d) && rid(d)) {
      if (!r.ospfOn) { r.ospfOn = true; net.every(10000, d, () => { if (d.g.ospf) hello(net, d); }, 100 + (net.id() % 53)); }
      if (r.rid !== rid(d)) { r.rid = rid(d); r.lsdb.clear(); r.nbr.clear(); r.lsaSig = ''; net.at(20, () => hello(net, d)); }
      for (const [k, n] of r.nbr) { const i = pair(d, n.ifn); if (!i?.rt!.up || ospfArea(d, i) === null) r.nbr.delete(k); }
      if (flap) net.at(20, () => { if (d.g.ospf) hello(net, d); });
      originate(net, d);
    } else { r.nbr.clear(); r.lsdb.clear(); r.ospfR = []; r.rid = ''; r.lsaSig = ''; }
  }
}
// ---------- RIP ----------
const ripIf = (d: Dev, i: Iface) => { const a = a4(i); return !!i.rt?.up && !!a && !!d.g.rip?.nets.some(n => inNet(a.a, n, classLen(n))); };
const ripOwn = (d: Dev) => d.ifs.filter(i => ripIf(d, i)).map(i => ({ net: netOf(a4(i)!.a, a4(i)!.len), len: a4(i)!.len, ifn: i.n, m: 0 }));
function age(net: Net, d: Dev) { for (const [k, r] of d.rt.rip) { if (r.m < 16 && net.t - r.t > 180000) { r.m = 16; r.t = net.t; } else if (r.m >= 16 && net.t - r.t > 60000) d.rt.rip.delete(k); } }
function trigger(net: Net, d: Dev) { if (d.rt.ripTrig) return; d.rt.ripTrig = true; net.at(40 + (net.id() % 30), () => { d.rt.ripTrig = false; if (d.g.rip && d.on) update(net, d); }); }
function update(net: Net, d: Dev) {
  const c = d.g.rip!, all = [...ripOwn(d), ...d.rt.rip.values()];
  if (c.def && routes(d).some(r => r.v === 4 && r.len === 0 && r.src === 'S')) all.push({ net: '0.0.0.0', len: 0, ifn: '', m: 0 });
  for (const i of d.ifs) {
    if (!ripIf(d, i) || c.passive.includes(i.n) || i.t === 'loop') continue;
    const me = a4(i)!, seen = new Map<string, any>();
    for (const r of all) {
      if (r.ifn === i.n && r.m < 16) continue; // horizonte dividido
      let e = { net: r.net, len: r.len, m: r.m };
      if (c.auto !== false && r.len > classLen(r.net) && major(r.net) !== major(me.a)) e = { net: major(r.net), len: classLen(r.net), m: r.m };
      const k = e.net + '/' + e.len, o = seen.get(k); if (!o || e.m < o.m) seen.set(k, e);
    }
    if (seen.size) send(net, d, '224.0.0.9', { k: 'udp', sp: 520, dp: 520, app: 'RIP', d: [...seen.values()], len: 4 + 20 * seen.size }, 12 + 20 * seen.size, { ifn: i.n, ttl: 2, src: me.a });
  }
}
export function ripIn(net: Net, d: Dev, i: Iface, src: string, rs: { net: string; len: number; m: number }[]): boolean {
  const a = a4(i);
  if (!d.g.rip || !routes4(d)) return false;
  if (!ripIf(d, i) || !a || !inNet(src, a.a, a.len)) { net.note('RIP no está activo en esa interfaz, o el vecino no comparte su red.'); return true; }
  let ch = false; const own = ripOwn(d);
  for (const r of rs) {
    const k = r.net + '/' + r.len, m = Math.min(16, r.m + 1), o = d.rt.rip.get(k);
    if (own.some(x => x.net === r.net && x.len === r.len)) continue;
    if (o && o.via === src) { o.t = o.m < 16 || m < 16 ? net.t : o.t; if (o.m !== m) { o.m = m; ch = true; net.note(m === 16 ? `${k} dejó de ser alcanzable por ${src}.` : `${k} ahora está a ${m} saltos.`); } }
    else if (m < 16 && (!o || m < o.m)) { d.rt.rip.set(k, { net: r.net, len: r.len, via: src, ifn: i.n, m, t: net.t }); ch = true; net.note(`Aprende ${k} por ${src}, a ${m} salto${m > 1 ? 's' : ''}.`); }
  }
  if (!ch) net.note('No trae nada nuevo.'); else trigger(net, d);
  return true;
}
// ---------- OSPF ----------
export function rid(d: Dev): string {
  if (d.g.ospf?.rid) return d.g.ospf.rid;
  const pick = (l: Iface[]) => l.map(i => a4(i)?.a).filter((x): x is string => !!x).sort((a, b) => (num(a) < num(b) ? 1 : -1))[0];
  return pick(d.ifs.filter(i => i.t === 'loop' && i.rt?.up)) ?? pick(d.ifs.filter(i => i.rt?.up)) ?? '';
}
export function ospfArea(d: Dev, i: Iface): number | null { const a = a4(i); if (!a) return null; return d.g.ospf?.nets.find(n => wildMatch(a.a, n.net, n.wild))?.area ?? null; }
export const ospfCost = (i: Iface) => i.t === 'loop' ? 1 : i.cost ?? Math.max(1, Math.floor(100 / (i.bw ? i.bw / 1000 : i.t === 'ser' ? 1.544 : i.t === 'sub' || i.t === 'svi' ? 1000 : i.speed ?? maxSpeed(i))));
const oif = (d: Dev) => d.ifs.filter(i => i.rt?.up && ospfArea(d, i) !== null);
const digest = (d: Dev) => [...d.rt.lsdb.values()].map((l: any) => l.rid + ':' + l.seq).sort().join();
function osend(net: Net, d: Dev, i: Iface, type: 'hello' | 'lsu', data: any, len: number) {
  send(net, d, '224.0.0.5', { k: 'ospf', type, rid: d.rt.rid, area: ospfArea(d, i)!, d: data, len } as L4, len, { ifn: i.n, ttl: 1, src: a4(i)!.a });
}
function hello(net: Net, d: Dev) {
  for (const [k, n] of d.rt.nbr) if (net.t - n.t > 40000) { d.rt.nbr.delete(k); originate(net, d); }
  for (const i of oif(d)) if (i.t !== 'loop' && !d.g.ospf!.passive.includes(i.n)) osend(net, d, i, 'hello', { len: a4(i)!.len, seen: [...d.rt.nbr.values()].filter((n: any) => n.ifn === i.n).map((n: any) => n.rid), sum: digest(d) }, 48);
}
export function ospfIn(net: Net, d: Dev, i: Iface, p: Pkt) {
  const b = p.b as Extract<L4, { k: 'ospf' }>, ar = d.g.ospf ? ospfArea(d, i) : null, a = a4(i);
  if (ar === null || !a) return net.note('OSPF no está activo en esa interfaz.');
  if (d.g.ospf!.passive.includes(i.n)) return net.note('La interfaz es pasiva: ignora los mensajes de OSPF.');
  if (b.area !== ar) return net.note(`No forma vecindad: el otro router anuncia el área ${b.area} y esta interfaz está en el área ${ar}.`, true);
  if (b.rid === d.rt.rid) return net.note(`No forma vecindad: los dos routers usan el mismo identificador, ${b.rid}.`, true);
  const N: Map<string, any> = d.rt.nbr, key = b.rid + '|' + i.n;
  if (b.type === 'hello') {
    if (i.t !== 'ser' && (b.d.len !== a.len || !inNet(p.src, a.a, a.len))) return net.note('No forma vecindad: la red o la máscara no coinciden.', true);
    let n = N.get(key); const first = !n; if (!n) { n = { rid: b.rid, ip: p.src, ifn: i.n, full: false }; N.set(key, n); net.note(`Descubre un vecino: ${b.rid}.`); }
    n.t = net.t; n.ip = p.src;
    const full = b.d.seen.includes(d.rt.rid), was = n.full; n.full = full;
    if (full && !was) { net.note(`Vecindad completa con ${b.rid}. Intercambian el mapa de la red.`); originate(net, d); flood(net, d, [...d.rt.lsdb.values()], [i]); }
    else if (full && b.d.sum !== digest(d) && net.t - (n.syn ?? -1e9) > 3000) { n.syn = net.t; flood(net, d, [...d.rt.lsdb.values()], [i]); }
    if (first || (full && !was)) osend(net, d, i, 'hello', { len: a.len, seen: [...N.values()].filter(x => x.ifn === i.n).map(x => x.rid), sum: digest(d) }, 48);
    return;
  }
  if (!N.get(key)?.full) return net.note('Todavía no es vecino completo. Ignora la actualización.');
  const news = b.d.filter((l: any) => { const o = d.rt.lsdb.get(l.rid); return l.rid !== d.rt.rid ? !o || l.seq > o.seq : false; });
  const mine = b.d.find((l: any) => l.rid === d.rt.rid), cur = d.rt.lsdb.get(d.rt.rid);
  if (mine && cur && mine.seq > cur.seq) { cur.seq = mine.seq + 1; flood(net, d, [cur]); }
  if (!news.length) return net.note('Ya conocía esa información.');
  for (const l of news) d.rt.lsdb.set(l.rid, l);
  spf(d); net.note(`Actualiza su mapa con ${news.map((l: any) => l.rid).join(', ')} y recalcula los caminos.`);
  flood(net, d, news, oif(d).filter(o => o !== i || i.t === 'eth'));
}
function flood(net: Net, d: Dev, ls: any[], on = oif(d)) {
  for (const i of on) if (i.t !== 'loop' && [...d.rt.nbr.values()].some((n: any) => n.ifn === i.n && n.full)) osend(net, d, i, 'lsu', JSON.parse(JSON.stringify(ls)), 28 + 36 * ls.length);
}
/** Publica el estado de los enlaces propios, si cambió. */
function originate(net: Net, d: Dev) {
  const links: any[] = [];
  for (const i of oif(d)) { const a = a4(i)!; links.push({ net: i.t === 'loop' ? a.a : netOf(a.a, a.len), len: i.t === 'loop' ? 32 : a.len, c: ospfCost(i) }); for (const n of d.rt.nbr.values()) if (n.ifn === i.n && n.full) links.push({ rid: n.rid, c: ospfCost(i) }); }
  const def = !!d.g.ospf!.def && routes(d).some(r => r.v === 4 && r.len === 0 && r.src === 'S'), sig = JSON.stringify([links, def]);
  if (sig !== d.rt.lsaSig) { d.rt.lsaSig = sig; const l = { rid: d.rt.rid, seq: (d.rt.lsdb.get(d.rt.rid)?.seq ?? Math.floor(net.t)) + 1, links, def }; d.rt.lsdb.set(l.rid, l); flood(net, d, [l]); }
  spf(d);
}
/** Dijkstra sobre el mapa. Un enlace cuenta si los dos extremos lo anuncian. */
function spf(d: Dev) {
  const db: Map<string, any> = d.rt.lsdb, me = d.rt.rid, dist = new Map<string, { c: number; n?: any }>([[me, { c: 0 }]]), done = new Set<string>();
  for (;;) {
    let u = ''; for (const [k, v] of dist) if (!done.has(k) && (!u || v.c < dist.get(u)!.c)) u = k;
    if (!u) break; done.add(u);
    for (const l of db.get(u)?.links ?? []) if (l.rid && db.get(l.rid)?.links.some((x: any) => x.rid === u)) {
      const c = dist.get(u)!.c + l.c; if (c >= (dist.get(l.rid)?.c ?? Infinity)) continue;
      const n = u === me ? [...d.rt.nbr.values()].filter((x: any) => x.rid === l.rid && x.full).sort((a: any, b: any) => ospfCost(pair(d, a.ifn)!) - ospfCost(pair(d, b.ifn)!))[0] : dist.get(u)!.n;
      if (n) dist.set(l.rid, { c, n });
    }
  }
  const best = new Map<string, Route>();
  const put = (net: string, len: number, m: number, n: any) => { const k = net + '/' + len, o = best.get(k); if (!o || m < o.m) best.set(k, { v: 4, net, len, via: n.ip, ifn: n.ifn, src: 'O', ad: 110, m }); };
  for (const [r, v] of dist) if (r !== me && v.n) { for (const l of db.get(r)?.links ?? []) if (l.net) put(l.net, l.len, v.c + l.c, v.n); if (db.get(r)?.def) put('0.0.0.0', 0, 1, v.n); }
  d.rt.ospfR = [...best.values()];
}
