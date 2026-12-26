import { CABLES, Cable, Dev, Kind, SPEC, Topo } from '../engine/model';
import { Net } from '../engine/net';
import { configure, Cli } from '../engine/ios';
import { setHost, Shell } from '../engine/host';
import { ifName } from '../engine/grammar';
import { a4, a6, probe, lookup } from '../engine/ip';
import { dnsOf, fetchUrl, resolve, Web } from '../engine/services';
import { connect, abort } from '../engine/tcp';
import type { Term } from '../engine/term';

/** Piezas para describir prácticas: topologías en texto, pasos de solución ejecutables y comprobaciones que prueban la red. */

export type Level = 'básico' | 'intermedio' | 'avanzado';
export const LEVELS: { id: Level; name: string }[] = [{ id: 'básico', name: 'Básico' }, { id: 'intermedio', name: 'Intermedio' }, { id: 'avanzado', name: 'Avanzado' }];

export interface TopoSpec {
  /** «nombre tipo x y», separados por punto y coma. */
  dev: string;
  /** «A:puerto B:puerto [cable] [metros]», separados por punto y coma. Sin puerto usa el primero libre. */
  wire?: string;
  cfg?: Record<string, string>;
  /** Equipos con configuración guardada en el arranque. */
  saved?: string[];
  /** Puertos dañados: «equipo:puerto». */
  broken?: string[];
}
/** Un paso de la solución. `run` configura; `cmd` se escribe en la terminal del equipo; el resto cambia la topología. */
export type Act = { on: string; run?: string; cmd?: string; power?: boolean; move?: [number, number] } | { wire: string } | { unwire: string } | { add: string } | { swap: string };
export interface Task { text: string; check: (c: Lab) => boolean | string; hints: string[] }
export interface Practice {
  id: string; mod: number; level: Level; title: string; min: number;
  goal: string; skills: string[]; story: string;
  topo: TopoSpec; tasks: Task[]; result: string;
  sol: Act[]; why: string; errors: [string, string][];
  /** Lecciones que conviene repasar. */
  read: string[];
}

export function apply(net: Net, d: Dev, text: string, refresh = true): string[] { return SPEC[d.kind].ios ? configure(net, d, text, refresh) : setHost(net, d, text, refresh); }
const port = (net: Net, name: string, p?: string) => { const d = net.dev(name); return { d, i: p ? (net.ifn(d, p) ? p : ifName(p) ?? p) : undefined }; };
export function wire(net: Net, s: string): string | null {
  const [a, b, c, len] = s.trim().split(/\s+/), [an, ap] = split(a), [bn, bp] = split(b), A = port(net, an, ap), B = port(net, bn, bp);
  let cable = c && c in CABLES ? (c as Exclude<Cable, 'wifi'>) : undefined;
  const g = net.suggest(A.d, B.d); cable ??= g?.c ?? 'straight';
  const free = (d: Dev) => d.ifs.find(i => !net.linkAt(d.id, i.n) && (cable === 'serial' ? i.t === 'ser' : cable === 'coax' ? i.t === 'coax' : i.t === 'eth') && (cable !== 'fiber' || i.n.startsWith('Gig')))?.n ?? d.ifs[0].n;
  return net.connect(cable, A.d.id, A.i ?? free(A.d), B.d.id, B.i ?? free(B.d), len ? +len : c && +c ? +c : undefined);
}
const split = (s: string): [string, string | undefined] => { const k = s.indexOf(':'); return k < 0 ? [s, undefined] : [s.slice(0, k), s.slice(k + 1)]; };
const list = (s?: string) => (s ?? '').split(/;|\n/).map(x => x.trim()).filter(Boolean);
export function build(t: TopoSpec): Topo {
  const net = new Net();
  for (const l of list(t.dev)) { const [n, k, x, y] = l.split(/\s+/); net.add(k as Kind, +x, +y, n); }
  for (const l of list(t.wire)) { const e = wire(net, l); if (e) throw new Error(`${l}: ${e}`); }
  for (const [n, s] of Object.entries(t.cfg ?? {})) { const bad = apply(net, net.dev(n), s); if (bad.length) throw new Error(`${n}: ${bad.join(' | ')}`); }
  for (const b of t.broken ?? []) { const [n, p] = split(b); port(net, n, p).d.ifs.find(i => i.n === (ifName(p!) ?? p))!.broken = true; }
  if (t.broken) net.refresh();
  for (const n of t.saved ?? []) { const d = net.dev(n); d.startup = JSON.parse(JSON.stringify({ g: d.g, ifs: d.ifs }, (k, v) => (k === 'rt' ? undefined : v))); }
  return net.save();
}
export const term = (net: Net, d: Dev): Term => (SPEC[d.kind].ios ? new Cli(net, d) : new Shell(net, d));
const cableAt = (net: Net, q: { d: Dev; i?: string }) => net.links.find(x => [x.a, x.b].some(e => e.d === q.d.id && (!q.i || e.i === q.i)));
/** Ejecuta un paso de solución. Devuelve los errores. */
export function perform(net: Net, a: Act): string[] {
  if ('wire' in a) { const e = wire(net, a.wire); return e ? [e] : []; }
  if ('unwire' in a) { const [n, p] = split(a.unwire), q = port(net, n, p), l = cableAt(net, q); if (!l) return ['No hay cable en ' + a.unwire]; net.unlink(l.id); return []; }
  if ('add' in a) { const [n, k, x, y] = a.add.split(/\s+/); net.add(k as Kind, +x, +y, n); return []; }
  if ('swap' in a) { const [p, c, len] = a.swap.split(/\s+/), [n, i] = split(p), q = port(net, n, i), l = cableAt(net, q); if (!l) return ['No hay cable en ' + p]; net.unlink(l.id); const e = net.connect(c as any, l.a.d, l.a.i, l.b.d, l.b.i, len ? +len : undefined); return e ? [e] : []; }
  const d = net.dev(a.on), bad: string[] = [];
  if (a.power !== undefined) { d.on = a.power; net.refresh(); }
  if (a.move) { [d.x, d.y] = a.move; net.refresh(); }
  if (a.run) bad.push(...apply(net, d, a.run));
  if (a.cmd) { const t = term(net, d); if (t instanceof Cli) t.mode = 'priv'; for (const l of a.cmd.split('\n')) { t.input(l.trim()); const end = net.t + 150000; while ((t.busy && !(t as any).sub) && net.t < end) net.run(net.t + 50); net.run(net.t + 3000); } }
  return bad;
}

/** Contexto de una comprobación. `net` es la red del estudiante; las pruebas corren en una copia. */
export class Lab {
  private copy?: Net;
  why = '';
  constructor(readonly net: Net) {}
  has(n: string) { return this.net.has(n); }
  dev(n: string) { return this.net.dev(n); }
  /** Copia de la red ya estabilizada: con direcciones entregadas y rutas aprendidas. */
  get test(): Net { if (!this.copy) { this.copy = this.net.clone(); this.copy.run(75000); } return this.copy; }
  private until<T>(f: (cb: (r: T) => void) => void, max = 30000): T | undefined { const n = this.test; let r: { v: T } | undefined; f(v => { r = { v }; }); const end = n.t + max; while (!r && n.t < end) n.run(n.t + 20); return r?.v; }
  /** Dirección de un equipo en la copia de prueba. */
  ip(n: string, i?: string): string | undefined { const d = this.test.dev(n); return (i ? [this.test.ifn(d, ifName(i) ?? i)!] : d.ifs).map(x => x && a4(x)?.a).find(Boolean) as string | undefined; }
  ip6(n: string): string | undefined { return this.test.dev(n).ifs.flatMap(a6).find(x => !x.a.startsWith('fe80'))?.a; }
  private explain(tag: number, alt: string) { const d = this.test.drops.get(tag); return d ? `En ${d.dev}: ${d.text}` : alt; }
  /** Hace ping de verdad. `to` puede ser una dirección o el nombre de un equipo. */
  ping(from: string, to: string, o: { size?: number; df?: boolean } = {}): boolean {
    if (!this.has(from)) { this.why = `Falta el equipo ${from}.`; return false; }
    const n = this.test, dst = this.has(to) ? this.ip(to) : to;
    if (!dst) { this.why = `${to} no tiene dirección IP.`; return false; }
    let last = 0, kind = '';
    for (let k = 0; k < 4; k++) { const r = this.until<any>(cb => probe(n, n.dev(from), dst, { size: 32, ...o }, cb)); if (r?.ok) return true; last = r?.tag ?? 0; kind = r?.kind ?? ''; }
    this.why = `El ping de ${from} a ${to} falla. ${this.explain(last, kind === 'timeout' ? 'La solicitud sale, pero no vuelve ninguna respuesta. Revisa el camino de vuelta.' : 'El destino no es alcanzable.')}`;
    return false;
  }
  noPing(from: string, to: string): boolean { const ok = !this.ping(from, to); this.why = ok ? '' : `${from} todavía llega a ${to}, y no debería.`; return ok; }
  pings(...ps: string[]): boolean { return ps.every(p => this.ping(...(p.split('>') as [string, string]))); }
  ms(from: string, to: string, size = 1000): number { const n = this.test, dst = this.has(to) ? this.ip(to)! : to; let best = Infinity; for (let k = 0; k < 5; k++) { const r = this.until<any>(cb => probe(n, n.dev(from), dst, { size, wait: 4000 }, cb)); if (r?.ok) best = Math.min(best, r.ms); } return best; }
  /** Saltos hasta un destino. */
  path(from: string, to: string): string[] { const n = this.test, dst = this.has(to) ? this.ip(to)! : to, o: string[] = []; for (let ttl = 1; ttl < 12; ttl++) { let r: any; for (let k = 0; k < 3 && !r?.from; k++) r = this.until<any>(cb => probe(n, n.dev(from), dst, { ttl }, cb)); if (!r?.from) break; o.push(r.from); if (r.ok) break; } return o; }
  web(from: string, url: string): Web { const r = this.until<Web>(cb => fetchUrl(this.test, this.test.dev(from), url, cb), 60000) ?? { ok: false, why: 'Sin respuesta.', step: 'conexión' as const }; this.why = r.ok ? '' : `${from} no puede abrir ${url}. ${r.why}${r.tag && this.test.drops.has(r.tag) ? ' ' + this.explain(r.tag, '') : ''}`; return r; }
  webOk(from: string, url: string, text = '') { const r = this.web(from, url); if (r.ok && !(r.status.includes('200') && r.body.includes(text))) this.why = `La página responde, pero no es la esperada.`; return r.ok && r.status.includes('200') && r.body.includes(text); }
  noWeb(from: string, url: string) { const r = this.web(from, url); this.why = r.ok ? `${from} todavía puede abrir ${url}, y no debería.` : ''; return !r.ok; }
  tcp(from: string, to: string, p: number): boolean { const n = this.test, dst = this.has(to) ? this.ip(to)! : to; const r = this.until<boolean>(cb => { const c = connect(n, n.dev(from), dst, p, 'TCP', { open: () => { abort(n, c); cb(true); }, fail: () => cb(false) }); }, 40000) ?? false; this.why = r ? '' : `${from} no puede abrir el puerto ${p} de ${to}.`; return r; }
  name(from: string, q: string): string | null { const r = this.until<any>(cb => resolve(this.test, this.test.dev(from), q, cb, { fresh: true })); this.why = r?.ip ? '' : `${from} no puede resolver ${q}. ${r?.why === 'noserver' ? 'No tiene servidor DNS.' : r?.why === 'none' ? 'El servidor no tiene ese nombre.' : 'El servidor no responde.'}`; return r?.ip ?? null; }
  dns(n: string) { return dnsOf(this.test.dev(n)); }
  /** La práctica pide haber hecho algo en la terminal. */
  did(dev: string, re: RegExp, ok = true): boolean { const r = this.net.facts.some(f => f.dev === dev && re.test(f.cmd) && (!ok || f.ok !== false)); if (!r) this.why = this.net.facts.some(f => f.dev === dev && re.test(f.cmd)) ? 'Ejecutaste la orden, pero no terminó bien.' : `Todavía no lo hiciste desde la terminal de ${dev}.`; return r; }
  /** Cable que une dos equipos, si lo hay. */
  link(a: string, b: string) { if (!this.has(a) || !this.has(b)) { this.why = `Falta ${this.has(a) ? b : a}.`; return undefined; } const A = this.dev(a).id, B = this.dev(b).id, l = this.net.links.find(x => (x.a.d === A && x.b.d === B) || (x.a.d === B && x.b.d === A)); this.why = l ? '' : `No hay un cable entre ${a} y ${b}.`; return l; }
  linked(a: string, b: string): boolean { const l = this.link(a, b); if (!l) return false; const f = this.net.fault(l); if (f) this.why = f; return !f; }
  /** Dispositivos de un tipo. */
  all(...k: Kind[]) { return [...this.net.devs.values()].filter(d => k.includes(d.kind)); }
  iface(n: string, i: string) { const d = this.net.dev(n); return this.net.ifn(d, ifName(i) ?? i); }
  via(n: string, dst: string) { return lookup(this.test.dev(n), dst); }
  /** La misma red, con un cable desconectado. Sirve para probar los caminos de respaldo. */
  cut(...ends: string[]): Lab { const n = this.net.clone(); n.run(40000); for (const e of ends) perform(n, { unwire: e }); return new Lab(n); }
  /** La misma red, con un equipo apagado. */
  off(...ds: string[]): Lab { const n = this.net.clone(); n.run(40000); for (const d of ds) perform(n, { on: d, power: false }); return new Lab(n); }
  /** Prueba sobre otra red y conserva la explicación si falla. */
  also(o: Lab, ok: boolean, when: string): boolean { if (!ok) this.why = `${when}: ${o.why || 'algo deja de funcionar.'}`; return ok; }
  /** Dirección y prefijo de la primera interfaz con IPv4. */
  addr(n: string, i?: string): string { const d = this.test.dev(n), a = (i ? [this.test.ifn(d, ifName(i) ?? i)!] : d.ifs).map(x => x && a4(x)).find(Boolean); return a ? `${a.a}/${a.len}` : ''; }
  is(n: string, want: string, i?: string): boolean { const a = this.addr(n, i); return a === want || this.fail(a ? `${n} tiene ${a}.` : `${n} no tiene dirección.`); }
  fail(s: string) { this.why = s; return false; }
}
export function verify(net: Net, p: Practice): { ok: boolean; why: string }[] {
  const c = new Lab(net);
  return p.tasks.map(t => { c.why = ''; try { const r = t.check(c); return { ok: r === true, why: r === true ? '' : typeof r === 'string' ? r : c.why || 'Todavía no se cumple.' }; } catch (e) { return { ok: false, why: e instanceof Error && e.message.startsWith('No existe') ? e.message + '.' : 'Falta parte de la topología.' }; } });
}
