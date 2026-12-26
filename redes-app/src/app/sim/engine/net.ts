import { FF, macIos, vlanSet } from './addr';
import { CABLES, Cable, Dev, Ev, Flight, Frame, Iface, IfRt, Kind, Link, Note, RANGE, SPEC, Topo, infoOf, maxSpeed, mediaOf, newDev, protoOf, short } from './model';
import * as ip from './ip';
import { hookRouting } from './routing';
import { hookServices } from './services';

interface Job { t: number; n: number; fn: () => void }
/** Cola de sucesos ordenada por tiempo. */
class Heap {
  a: Job[] = [];
  private lt(i: number, j: number) { const x = this.a[i], y = this.a[j]; return x.t < y.t || (x.t === y.t && x.n < y.n); }
  private sw(i: number, j: number) { [this.a[i], this.a[j]] = [this.a[j], this.a[i]]; }
  push(j: Job) { let i = this.a.push(j) - 1; while (i && this.lt(i, (i - 1) >> 1)) { this.sw(i, (i - 1) >> 1); i = (i - 1) >> 1; } }
  pop(): Job { const r = this.a[0], e = this.a.pop()!; if (this.a.length) { this.a[0] = e; for (let i = 0; ;) { let m = i; for (const c of [2 * i + 1, 2 * i + 2]) if (c < this.a.length && this.lt(c, m)) m = c; if (m === i) break; this.sw(i, m); i = m; } } return r; }
}
export interface Peer { l: Link; d: Dev; i: Iface }
export interface Fact { dev: string; cmd: string; ok?: boolean; out?: string }
type Role = 'raíz' | 'designado' | 'alternativo';
export interface StpInfo { root: string; rootPrio: number; prio: number; cost: number; port?: string; roles: Map<string, Role> }

const freshRt = (): IfRt => ({ up: false, phys: false, why: '', blk: new Set(), busy: [0, 0], inp: 0, out: 0, drop: 0 });

/** Red simulada: equipos, cables, reloj y capas 1 y 2. No depende de Angular ni del navegador. */
export class Net {
  t = 0;
  devs = new Map<string, Dev>();
  links: Link[] = [];
  /** Asociaciones Wi-Fi vigentes. Se calculan, no se guardan. */
  air: Link[] = [];
  notes: Note[] = [];
  seq = 1;
  flights: Flight[] = [];
  evs: Ev[] = [];
  /** Registrar cada trama recibida, para el panel de simulación. */
  rec = false;
  storm = false;
  drops = new Map<number, { dev: string; text: string }>();
  facts: Fact[] = [];
  private q = new Heap();
  private n = 1;
  private at_ = new Map<string, Peer[]>();
  private load = { t: 0, n: 0 };
  cur: Ev | null = null;

  static from(topo: Topo): Net {
    const n = new Net(), c = JSON.parse(JSON.stringify(topo)) as Topo;
    c.devs.forEach(d => n.devs.set(d.id, d));
    n.links = c.links; n.notes = c.notes ?? []; n.seq = c.seq;
    n.refresh();
    return n;
  }
  save(): Topo {
    return JSON.parse(JSON.stringify({ v: 1, devs: [...this.devs.values()], links: this.links, notes: this.notes, seq: this.seq }, (k, v) => (k === 'rt' ? undefined : v)));
  }
  clone() { return Net.from(this.save()); }

  // ---------- Reloj ----------
  id() { return this.n++; }
  at(ms: number, fn: () => void) { this.q.push({ t: this.t + ms, n: this.n++, fn }); }
  every(ms: number, d: Dev, fn: () => void, first = ms) { const g = () => { if (this.devs.get(d.id) !== d) return; if (d.on) fn(); this.at(ms, g); }; this.at(first, g); }
  get next() { return this.q.a[0]?.t ?? Infinity; }
  /** Ejecuta un solo suceso y devuelve si había alguno. */
  tick(): boolean { if (!this.q.a.length) return false; const j = this.q.pop(); this.t = Math.max(this.t, j.t); j.fn(); return true; }
  run(until: number, max = 60000) { let k = 0; while (this.next <= until && k++ < max) this.tick(); if (k <= max) this.t = Math.max(this.t, until); }
  /** Avanza hasta la próxima trama que cumpla el filtro. */
  step(show: (e: Ev) => boolean, horizon = 60000): Ev | null {
    const end = this.t + horizon; let len = this.evs.length, last = this.evs[len - 1]?.id ?? 0;
    while (this.next <= end && this.tick()) {
      const fresh = this.evs.filter(e => e.id > last);
      const e = fresh.find(show);
      if (e) return e;
      if (fresh.length) last = fresh[fresh.length - 1].id;
      len = this.evs.length;
    }
    return null;
  }

  // ---------- Topología ----------
  dev(name: string): Dev { const d = [...this.devs.values()].find(x => x.g.name === name) ?? this.devs.get(name); if (!d) throw new Error('No existe ' + name); return d; }
  has(name: string) { return [...this.devs.values()].some(d => d.g.name === name); }
  ifn(d: Dev, n: string): Iface | undefined { return d.ifs.find(i => i.n === n); }
  add(kind: Kind, x: number, y: number, name?: string): Dev {
    if (!name) { let k = kind === 'router' || kind === 'pc' || SPEC[kind].prefix ? 1 : 0; while (this.has(SPEC[kind].prefix + k)) k++; name = SPEC[kind].prefix + k; }
    const s = this.seq++, d = newDev(kind, 'd' + s, name, x, y, s);
    this.devs.set(d.id, d); this.refresh();
    return d;
  }
  remove(id: string) { this.links = this.links.filter(l => l.a.d !== id && l.b.d !== id); this.devs.delete(id); this.refresh(); }
  linkAt(d: string, i: string) { return this.links.find(l => (l.a.d === d && l.a.i === i) || (l.b.d === d && l.b.i === i)); }
  /** Conecta dos puertos. Devuelve el motivo si no se puede. */
  connect(c: Exclude<Cable, 'wifi'>, a: string, ai: string, b: string, bi: string, len?: number): string | null {
    const da = this.devs.get(a)!, db = this.devs.get(b)!;
    if (a === b) return 'Un cable necesita dos equipos distintos.';
    for (const [d, i] of [[da, ai], [db, bi]] as const) {
      const f = this.ifn(d, i)!;
      if (this.linkAt(d.id, i)) return `${short(i)} de ${d.g.name} ya tiene un cable.`;
      if (!mediaOf(d, f).includes(CABLES[c].media)) return `El conector no entra: ${short(i)} de ${d.g.name} no admite ${CABLES[c].label.toLowerCase()}.`;
    }
    this.links.push({ id: 'l' + this.seq++, c, a: { d: a, i: ai }, b: { d: b, i: bi }, ...(len ? { len } : {}) });
    if (c === 'serial') { const i = this.ifn(da, ai)!; i.clock ??= 2000000; }
    this.refresh();
    return null;
  }
  unlink(id: string) { this.links = this.links.filter(l => l.id !== id); this.refresh(); }
  /** Cable que corresponde a dos equipos, y sus primeros puertos libres. */
  suggest(a: Dev, b: Dev): { c: Exclude<Cable, 'wifi'>; ai: string; bi: string } | null {
    const free = (d: Dev, m: string) => d.ifs.filter(i => mediaOf(d, i).includes(m as any) && !this.linkAt(d.id, i.n));
    for (const c of ['coax', 'straight', 'serial'] as const) {
      const m = CABLES[c].media, x = free(a, m)[0], y = free(b, m)[0];
      if (x && y) return { c: c === 'straight' && mdi(a) === mdi(b) ? 'cross' : c, ai: x.n, bi: y.n };
    }
    return null;
  }
  peers(d: Dev, i: Iface): Peer[] { return this.at_.get(d.id + '|' + i.n) ?? []; }

  /** Motivo por el que un cable no da enlace, o null si lo da. */
  fault(l: Link): string | null {
    const A = this.devs.get(l.a.d)!, B = this.devs.get(l.b.d)!, a = this.ifn(A, l.a.i)!, b = this.ifn(B, l.b.i)!;
    for (const d of [A, B]) if (!d.on) return `${d.g.name} está apagado.`;
    for (const [d, i] of [[A, a], [B, b]] as const) { if (!i.on) return `${short(i.n)} de ${d.g.name} está desactivada.`; if (i.broken) return `${short(i.n)} de ${d.g.name} no recibe señal.`; if (i.rt?.errd) return `${short(i.n)} de ${d.g.name} se bloqueó por seguridad de puerto.`; }
    if (l.c === 'wifi') return null;
    if ((l.len ?? 0) > CABLES[l.c].max) return `El cable mide ${l.len} m y este tipo llega a ${CABLES[l.c].max} m.`;
    if ((l.c === 'straight' || l.c === 'cross') && !SPEC[A.kind].mdix && !SPEC[B.kind].mdix && (l.c === 'straight') === (mdi(A) === mdi(B)))
      return l.c === 'straight' ? 'Con cable directo, estos dos equipos transmiten por el mismo par. Hace falta uno cruzado.' : 'Entre estos dos equipos hace falta un cable directo.';
    if (l.c !== 'serial' && a.speed && b.speed && a.speed !== b.speed) return `Velocidades distintas: ${a.speed} y ${b.speed} Mbps.`;
    return null;
  }

  /** Recalcula enlaces, asociaciones Wi-Fi, troncales y STP. Se llama tras cualquier cambio. */
  refresh() {
    const all = [...this.devs.values()];
    this.storm = false;
    for (const d of all) { d.rt ??= ip.newRt(); for (const i of d.ifs) i.rt ??= freshRt(); }
    this.air = [];
    for (const d of all) for (const i of d.ifs) if (i.t === 'wlan' && SPEC[d.kind].host) {
      const r = this.radio(d, i);
      if (r.ap) this.air.push({ id: `w${d.id}`, c: 'wifi', a: { d: r.ap.d.id, i: r.ap.i.n }, b: { d: d.id, i: i.n } });
      i.rt!.why = r.why;
    }
    this.at_.clear();
    const put = (d: Dev, i: Iface, p: Peer) => { const k = d.id + '|' + i.n; this.at_.set(k, [...(this.at_.get(k) ?? []), p]); };
    const was = new Map<Iface, boolean>();
    for (const d of all) for (const i of d.ifs) { was.set(i, i.rt!.up); if (i.t !== 'wlan') i.rt!.why = ''; i.rt!.phys = false; i.rt!.up = false; }
    for (const l of [...this.links, ...this.air]) {
      const A = this.devs.get(l.a.d)!, B = this.devs.get(l.b.d)!, a = this.ifn(A, l.a.i)!, b = this.ifn(B, l.b.i)!;
      put(A, a, { l, d: B, i: b }); put(B, b, { l, d: A, i: a });
      const why = this.fault(l);
      if (why) { a.rt!.why = b.rt!.why = why; continue; }
      a.rt!.phys = b.rt!.phys = true;
      if (l.c === 'serial' && !a.clock) a.rt!.why = b.rt!.why = `Falta la señal de reloj en ${A.g.name} (clock rate).`;
      else a.rt!.up = b.rt!.up = true;
    }
    for (const d of all) for (const i of d.ifs) if (i.t === 'wlan' && !SPEC[d.kind].host) { i.rt!.phys = i.rt!.up = d.on && i.on && i.wifi?.on !== false; }
    for (const d of all) for (const i of d.ifs) if (i.sw) {
      const p = this.peers(d, i)[0];
      const m = i.mode, pm = p?.i.sw ? p.i.mode : undefined;
      i.rt!.trunk = m === 'trunk' || (m === 'dynamic auto' && (pm === 'trunk' || pm === 'dynamic desirable')) || (m === 'dynamic desirable' && (pm === 'trunk' || pm === 'dynamic desirable' || pm === 'dynamic auto'));
    }
    this.stp(all);
    for (const d of all) for (const i of d.ifs) {
      const r = i.rt!;
      if (i.t === 'loop') r.phys = r.up = d.on && i.on;
      else if (i.t === 'sub') { const p = this.ifn(d, i.n.split('.')[0])!; r.phys = p.rt!.phys && i.on; r.up = p.rt!.up && i.on; if (!i.on) r.why = 'La subinterfaz está desactivada.'; }
      else if (i.t === 'svi') {
        r.phys = r.up = d.on && i.on && !!d.g.vlans?.[i.vlan!] && d.ifs.some(o => o.sw && this.carries(d, o, i.vlan!));
        if (!i.on) r.why = 'La interfaz está desactivada.'; else if (!r.up) r.why = d.g.vlans?.[i.vlan!] ? `Ningún puerto activo pertenece a la VLAN ${i.vlan}.` : `La VLAN ${i.vlan} no existe.`;
      } else if (!r.up && !r.why) r.why = !i.on ? 'La interfaz está desactivada.' : i.t === 'wlan' ? '' : 'Sin cable.';
    }
    for (const d of all) for (const i of d.ifs) {
      if (was.get(i) && !i.rt!.up) { i.rt!.busy = [this.t, this.t]; for (const [k, m] of d.rt.mac) if (m.port === i.n) d.rt.mac.delete(k); }
    }
    for (const d of all) ip.changed(this, d, was);
    hookServices(this, all, was);
    hookRouting(this, all, was);
  }
  radio(d: Dev, i: Iface): { ap?: { d: Dev; i: Iface }; why: string } {
    if (!d.on || !i.on) return { why: 'El Wi-Fi está desactivado.' };
    if (!i.wifi?.ssid) return { why: 'No hay ninguna red Wi-Fi elegida.' };
    let best: { d: Dev; i: Iface } | undefined, bd = Infinity, why = `No hay ninguna red llamada «${i.wifi.ssid}».`;
    for (const o of this.devs.values()) if (o.on && !SPEC[o.kind].host) for (const w of o.ifs) if (w.t === 'wlan' && w.on && w.wifi?.on !== false && w.wifi?.ssid === i.wifi.ssid) {
      const k = Math.hypot(o.x - d.x, o.y - d.y);
      if (k > RANGE) { if (!best) why = `«${i.wifi.ssid}» está fuera de alcance.`; }
      else if ((w.wifi.pass || '') !== (i.wifi.pass || '')) { if (!best) why = 'La clave del Wi-Fi no coincide.'; }
      else if (k < bd) { bd = k; best = { d: o, i: w }; }
    }
    return best ? { ap: best, why: '' } : { why };
  }
  /** Puntos de acceso cercanos cuyos canales se pisan con este. */
  clash(d: Dev, i: Iface): Dev[] {
    if (!i.wifi) return [];
    return [...this.devs.values()].filter(o => o !== d && o.on && !SPEC[o.kind].host && Math.hypot(o.x - d.x, o.y - d.y) < RANGE * 1.6 && o.ifs.some(w => w.t === 'wlan' && w.on && w.wifi?.on !== false && Math.abs((w.wifi?.ch ?? 1) - (i.wifi!.ch ?? 1)) < 5));
  }

  // ---------- Capa 2 ----------
  /** El puerto transporta esa VLAN y no está bloqueado. */
  carries(d: Dev, i: Iface, v: number): boolean {
    if (!i.sw || !i.rt?.up) return false;
    if (!SPEC[d.kind].ios) return true;
    return this.member(d, i, v) && !i.rt.blk.has(v);
  }
  member(d: Dev, i: Iface, v: number) { return !!d.g.vlans?.[v] && (i.rt!.trunk ? !i.allow || vlanSet(i.allow).has(v) : (i.vlan ?? 1) === v); }
  /** Árbol de expansión por VLAN, calculado con las mismas reglas de 802.1D: prioridad, MAC, costo y puerto. */
  private stp(all: Dev[]) {
    for (const d of all) { d.rt.stp = new Map<number, StpInfo>(); for (const i of d.ifs) i.rt!.blk = new Set(); }
    const sws = all.filter(d => d.on && SPEC[d.kind].sw && SPEC[d.kind].ios);
    const vl = new Set(sws.flatMap(d => Object.keys(d.g.vlans!).map(Number)));
    for (const v of vl) {
      const part = sws.filter(d => d.g.vlans![v] && !d.g.stpOff?.includes(v));
      const prio = (d: Dev) => (d.g.stp?.[v] ?? 32768) + v, bid = (d: Dev) => prio(d).toString().padStart(6, '0') + d.ifs[0].mac;
      const cost = (i: Iface) => i.stpCost ?? ({ 10: 100, 100: 19, 1000: 4 } as Record<number, number>)[i.speed ?? maxSpeed(i)] ?? 19;
      type P = { d: Dev; i: Iface; k: number };
      const seg = new Map<string, P[]>();
      for (const d of part) d.ifs.forEach((i, k) => {
        if (!i.sw || !i.rt!.up || !this.member(d, i, v)) return;
        // Un segmento es un cable, o varios unidos por equipos que no hablan STP.
        const seen = new Set<string>(), out: string[] = [];
        const walk = (dv: Dev, it: Iface) => { for (const p of this.peers(dv, it)) { if (!p.i.rt!.up || seen.has(p.l.id)) continue; seen.add(p.l.id); out.push(p.l.id); if (p.d.kind === 'hub' || (SPEC[p.d.kind].sw && !SPEC[p.d.kind].ios) || (SPEC[p.d.kind].ios && SPEC[p.d.kind].sw && p.d.g.stpOff?.includes(v))) for (const o of p.d.ifs) if (o !== p.i && (o.sw || p.d.kind === 'hub') && o.rt!.up) walk(p.d, o); } };
        walk(d, i);
        const key = out.sort()[0]; if (key) seg.set(key, [...(seg.get(key) ?? []), { d, i, k }]);
      });
      const root = new Map(part.map(d => [d, d])), rc = new Map(part.map(d => [d, 0])), rp = new Map<Dev, P>();
      const better = (r1: Dev, c1: number, b1: string, k1: number, r2: Dev, c2: number, b2: string, k2: number) => { const x = bid(r1), y = bid(r2); return x !== y ? x < y : c1 !== c2 ? c1 < c2 : b1 !== b2 ? b1 < b2 : k1 < k2; };
      const chief = (ps: P[]) => ps.reduce((a, b) => (better(root.get(b.d)!, rc.get(b.d)!, bid(b.d), b.k, root.get(a.d)!, rc.get(a.d)!, bid(a.d), a.k) ? b : a));
      for (let k = 0; k <= part.length + 1; k++) {
        const snap = [...seg.values()].map(ps => ({ ps, c: chief(ps) })).map(x => ({ ...x, r: root.get(x.c.d)!, rc: rc.get(x.c.d)! }));
        for (const d of part) {
          let b = { r: d, c: 0, b: bid(d), k: -1, p: undefined as P | undefined, mine: -1 };
          for (const s of snap) for (const p of s.ps) if (p.d === d && s.c.d !== d) { const c = s.rc + cost(p.i); if (better(s.r, c, bid(s.c.d), s.c.k * 100 + p.k, b.r, b.c, b.b, b.k)) b = { r: s.r, c, b: bid(s.c.d), k: s.c.k * 100 + p.k, p, mine: p.k }; }
          root.set(d, b.r); rc.set(d, b.c); if (b.p) rp.set(d, b.p); else rp.delete(d);
        }
      }
      for (const d of part) d.rt.stp.set(v, { root: root.get(d)!.ifs[0].mac, rootPrio: prio(root.get(d)!), prio: prio(d), cost: rc.get(d)!, port: rp.get(d)?.i.n, roles: new Map() } satisfies StpInfo);
      for (const ps of seg.values()) { const c = chief(ps); for (const p of ps) { const role: Role = p === c ? 'designado' : rp.get(p.d)?.i === p.i ? 'raíz' : 'alternativo'; p.d.rt.stp.get(v).roles.set(p.i.n, role); if (role === 'alternativo') p.i.rt!.blk.add(v); } }
    }
  }

  // ---------- Transmisión ----------
  note(text: string, drop = false) {
    if (!this.cur) return;
    this.cur.notes.push(text);
    if (drop) { this.cur.drop = true; const d = this.devs.get(this.cur.to); if (d) this.drops.set(this.cur.f.tag, { dev: d.g.name, text }); }
  }
  /** Agrupa las notas de algo que un equipo hace por iniciativa propia. */
  local(d: Dev, f: Frame, fn: () => void) {
    if (this.cur) return fn();
    const e: Ev = { id: this.n++, t: this.t, from: d.id, to: d.id, inn: '', f, proto: protoOf(f), info: infoOf(f), notes: [] };
    this.cur = e; this.push(e); fn(); this.cur = null;
  }
  private push(e: Ev) { if (this.rec) { this.evs.push(e); if (this.evs.length > 1500) this.evs.splice(0, 500); } }

  tx(d: Dev, i: Iface, f: Frame) {
    const r = i.rt!;
    if (!r.up) { r.drop++; this.note(`${short(i.n)} no tiene enlace. ${r.why}`, true); return; }
    let ps = this.peers(d, i).filter(p => p.i.rt!.up);
    if (i.t === 'wlan' && !SPEC[d.kind].host && !(parseInt(f.dst[1], 16) & 1)) ps = ps.filter(p => p.i.mac === f.dst);
    if (this.storm && this.load.n > 0) { r.drop++; this.note('La red está saturada por una tormenta de difusión.', true); return; }
    r.out++;
    for (const p of ps) {
      const sp = i.t === 'ser' ? (this.dce(p.l)?.clock ?? 2e6) / 1e6 : Math.min(i.speed ?? maxSpeed(i), p.i.speed ?? maxSpeed(p.i));
      let ms = (f.size * 8) / (sp * 1000);
      if (i.t === 'wlan') { ms += .5; if (this.clash(i.wifi && !SPEC[d.kind].host ? d : p.d, SPEC[d.kind].host ? p.i : i).length) { r.n = (r.n ?? 0) + 1; ms += r.n % 3 ? 6 : 25; this.note('Otra red usa un canal que se pisa con este. La trama tuvo que repetirse.'); } }
      const start = Math.max(this.t, r.busy[0]); // la cola admite el equivalente a 64 tramas completas
      if ((start - this.t) * sp * 125 > 64 * 1518) { r.drop++; this.note(`La cola de ${short(i.n)} está llena.`, true); continue; }
      if (i.t !== 'wlan') r.busy[0] = start + ms;
      const half = (x: Iface) => x.duplex === 'half';
      if (p.l.c !== 'serial' && half(i) !== half(p.i) && i.t === 'eth') { r.n = (r.n ?? 0) + 1; if (r.n % 3 === 0) { r.drop++; this.note(`Colisión tardía en ${short(i.n)}: un extremo usa half duplex y el otro full.`, true); continue; } }
      const t1 = start + ms + (p.l.len ?? 5) / 200000 + .005;
      const fl: Flight = { id: this.n++, link: p.l.id, from: d.id, to: p.d.id, t0: start, t1, f, proto: protoOf(f) };
      if (this.rec) this.flights.push(fl);
      if (this.flights.length > 3000) this.flights.splice(0, 1500);
      this.at(t1 - this.t, () => this.rx(p.d, p.i, f, d));
    }
  }
  dce(l: Link) { return l.c === 'serial' ? this.ifn(this.devs.get(l.a.d)!, l.a.i) : undefined; }

  private rx(d: Dev, i: Iface, f: Frame, from: Dev) {
    if (this.devs.get(d.id) !== d || !d.on || !i.rt!.up) return;
    if (this.t - this.load.t > 20) this.load = { t: this.t, n: 0 };
    if (++this.load.n > 15000 || this.storm) { if (!this.storm) this.storm = true; return; }
    i.rt!.inp++;
    const e: Ev = { id: this.n++, t: this.t, from: from.id, to: d.id, inn: i.n, f, proto: protoOf(f), info: infoOf(f), notes: [] };
    this.cur = e; this.push(e);
    if (d.kind === 'hub') { this.note('Repite la señal por todos los demás puertos. No mira direcciones.'); for (const o of d.ifs) if (o !== i && o.rt!.up) this.tx(d, o, f); }
    else if (i.sw) this.bridge(d, i, f);
    else this.toL3(d, i, f);
    this.cur = null;
  }
  private bridge(d: Dev, i: Iface, f: Frame) {
    const ios = SPEC[d.kind].ios, r = i.rt!;
    let v = 1;
    if (ios) {
      if (r.trunk) v = f.vlan ?? i.native ?? 1;
      else { v = i.vlan ?? 1; if (f.vlan !== undefined && f.vlan !== v) return this.note(`${short(i.n)} es un puerto de acceso de la VLAN ${v} y la trama trae la etiqueta ${f.vlan}. Se descarta.`, true); }
      if (!d.g.vlans![v]) return this.note(`La VLAN ${v} no existe en ${d.g.name}. Se descarta.`, true);
      if (!this.member(d, i, v)) return this.note(`El troncal ${short(i.n)} no permite la VLAN ${v}. Se descarta.`, true);
      if (r.blk.has(v)) return this.note(`STP mantiene ${short(i.n)} bloqueado en la VLAN ${v} para evitar un bucle.`, false);
      if (i.sec && !r.trunk && !this.secure(d, i, f.src)) return;
    }
    const tab: Map<string, { port: string; t: number }> = d.rt.mac, k = v + '|' + f.src, old = tab.get(k);
    if (!old || old.port !== i.n) this.note(`Aprende: ${macIos(f.src)} está en ${short(i.n)}${ios ? `, VLAN ${v}` : ''}.`);
    tab.set(k, { port: i.n, t: this.t });
    const group = !!(parseInt(f.dst[1], 16) & 1), svi = d.ifs.find(x => x.t === 'svi' && x.vlan === v && x.rt!.up);
    if (svi && (group || f.dst === svi.mac)) { if (!group) this.note(`La trama es para ${svi.n} de este equipo.`); this.toL3(d, svi, { ...f, vlan: undefined }); if (!group) return; }
    this.forward(d, v, f, i);
  }
  /** Reenvía dentro de una VLAN: por un puerto si conoce la MAC, por todos si no. */
  forward(d: Dev, v: number, f: Frame, from?: Iface) {
    const ios = SPEC[d.kind].ios, hit = d.rt.mac.get(v + '|' + f.dst), group = !!(parseInt(f.dst[1], 16) & 1);
    if (hit && this.t - hit.t < 300000 && !group) {
      const o = this.ifn(d, hit.port)!;
      if (o === from && o.t !== 'wlan') return this.note('El destino está en el mismo puerto por el que llegó. No la reenvía.');
      if (this.carries(d, o, v)) { this.note(`Conoce el destino: la envía solo por ${short(o.n)}.`); return this.egress(d, o, v, f); }
    }
    const outs = d.ifs.filter(o => o.sw && (o !== from || (o.t === 'wlan' && group)) && this.carries(d, o, v));
    if (!outs.length) return this.note(`No hay otro puerto activo${ios ? ` en la VLAN ${v}` : ''}.`, !group);
    this.note(group ? `Es para un grupo: la envía por ${outs.length} puerto${outs.length > 1 ? 's' : ''}${ios ? ` de la VLAN ${v}` : ''}.` : `No conoce ${macIos(f.dst)}: inunda por ${outs.length} puerto${outs.length > 1 ? 's' : ''}${ios ? ` de la VLAN ${v}` : ''}.`);
    for (const o of outs) this.egress(d, o, v, f);
  }
  private egress(d: Dev, o: Iface, v: number, f: Frame) {
    if (!SPEC[d.kind].ios) return this.tx(d, o, f);
    const tag = o.rt!.trunk && v !== (o.native ?? 1);
    if (tag && f.vlan !== v) this.note(`${short(o.n)} es troncal: agrega la etiqueta de la VLAN ${v}.`);
    this.tx(d, o, { ...f, vlan: tag ? v : undefined, size: f.size + (tag ? 4 : 0) - (f.vlan !== undefined ? 4 : 0) });
  }
  private secure(d: Dev, i: Iface, mac: string): boolean {
    const s = i.sec!, seen = (i.rt!.sec ??= new Set(s.macs));
    if (seen.has(mac)) return true;
    if (seen.size < s.max) { seen.add(mac); if (s.sticky && !s.macs.includes(mac)) s.macs.push(mac); return true; }
    i.rt!.viol = (i.rt!.viol ?? 0) + 1;
    if (s.viol === 'shutdown') { this.note(`Seguridad de puerto: ${macIos(mac)} no está permitida. ${short(i.n)} se apaga (err-disabled).`, true); i.rt!.errd = true; const c = this.cur; this.at(0, () => this.refresh()); this.cur = c; }
    else this.note(`Seguridad de puerto: ${macIos(mac)} no está permitida en ${short(i.n)}. Se descarta.`, true);
    return false;
  }
  private toL3(d: Dev, i: Iface, f: Frame) {
    if (i.t === 'eth' && !i.sw) {
      const subs = d.ifs.filter(s => s.t === 'sub' && s.n.startsWith(i.n + '.'));
      const s = subs.find(x => (f.vlan === undefined ? x.nativeTag : x.tag === f.vlan));
      if (s) { if (!s.rt!.up) return this.note(`La subinterfaz ${short(s.n)} está desactivada.`, true); if (f.vlan !== undefined) this.note(`La etiqueta ${f.vlan} corresponde a ${short(s.n)}.`); i = s; }
      else if (f.vlan !== undefined) return this.note(`Llegó con la etiqueta ${f.vlan} y ninguna subinterfaz la atiende. Se descarta.`, true);
    }
    if (i.t !== 'ser' && f.dst !== i.mac && f.dst !== FF && !(parseInt(f.dst[1], 16) & 1)) return this.note('La MAC de destino no es la suya. Ignora la trama.');
    if (f.arp) ip.arpIn(this, d, i, f); else ip.ipIn(this, d, i, f.ip!, f);
  }
  /** Envía una trama desde una interfaz de capa 3, sea física, subinterfaz o VLAN. */
  emit(d: Dev, i: Iface, f: Frame) {
    if (i.t === 'svi') return this.forward(d, i.vlan!, f);
    if (i.t === 'sub') { const p = this.ifn(d, i.n.split('.')[0])!; return this.tx(d, p, i.nativeTag ? f : { ...f, vlan: i.tag, size: f.size + 4 }); }
    if (i.t !== 'loop') this.tx(d, i, f);
  }
}
const mdi = (d: Dev) => !(SPEC[d.kind].sw || d.kind === 'hub');
