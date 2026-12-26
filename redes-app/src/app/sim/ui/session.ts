import { signal } from '@angular/core';
import { store } from '../../core/store';
import { Cable, Dev, Ev, Iface, Kind, Link, SPEC, Topo, protoOf } from '../engine/model';
import { Fact, Net } from '../engine/net';
import { Cli, reboot } from '../engine/ios';
import { Shell } from '../engine/host';
import { a4, probe } from '../engine/ip';
import type { Term } from '../engine/term';

export type Tool = { t: 'select' } | { t: 'add'; kind: Kind } | { t: 'cable'; c: Exclude<Cable, 'wifi'> | 'auto'; from?: { d: string; i?: string } } | { t: 'ping'; from?: string } | { t: 'delete' } | { t: 'note' };
export interface Fly { id: number; from: string; to: string; proto: string; drop: boolean; t0: number; k: number }
export interface Saved { topo: Topo; facts?: Fact[] }
export const EMPTY: Topo = { v: 1, devs: [], links: [], notes: [], seq: 1 };
export const PROTOS = ['ARP', 'ICMP', 'TCP', 'HTTP', 'DNS', 'DHCP', 'RIP', 'OSPF', 'NDP', 'Otros'];
const group = (p: string) => (p === 'ICMPv6' ? 'ICMP' : p === 'HTTPS' ? 'HTTP' : PROTOS.includes(p) ? p : 'Otros');

/** Estado del laboratorio abierto. Hace avanzar el reloj del motor y avisa a la interfaz mediante señales. */
export class Session {
  net = new Net();
  /** Cambia cada vez que algo de la red puede verse distinto. */
  readonly v = signal(0);
  readonly mode = signal<'real' | 'sim'>('real');
  readonly playing = signal(false);
  readonly speed = signal(1);
  readonly tool = signal<Tool>({ t: 'select' });
  readonly sel = signal<{ k: 'dev' | 'link' | 'note'; id: string } | null>(null);
  readonly flies = signal<Fly[]>([]);
  /** Enlaces con tráfico reciente en tiempo real. */
  readonly glow = signal<Map<string, number>>(new Map());
  readonly events = signal<Ev[]>([]);
  readonly ev = signal<Ev | null>(null);
  readonly hidden = signal<Set<string>>(new Set());
  readonly msg = signal<{ text: string; bad?: boolean } | null>(null);
  readonly canUndo = signal(false);
  readonly canRedo = signal(false);
  readonly saved = signal(true);
  readonly termFor = signal<string | null>(null);
  private terms = new Map<string, Term>();
  private raf = 0; private last = 0; private seen = 0; private wait = 0; private evN = 0; private poll = 0;
  private undoL: string[] = []; private redoL: string[] = []; private snap = '';
  private msgT: ReturnType<typeof setTimeout> | undefined;
  constructor(private readonly reduced: () => boolean, private readonly persist: (s: Saved) => void) {}

  // ---------- Vida ----------
  load(s: Saved, keep = false) {
    this.net = Net.from(s.topo); this.net.rec = true; this.net.facts = s.facts ?? [];
    this.snap = JSON.stringify(this.net.save());
    if (!keep) { this.undoL = []; this.redoL = []; this.sel.set(null); this.termFor.set(null); }
    this.terms.clear(); this.clearEvents(); this.marks(); this.touch();
  }
  start() { this.last = performance.now(); const f = (t: number) => { this.raf = requestAnimationFrame(f); this.frame(t); }; this.raf = requestAnimationFrame(f); }
  stop() { cancelAnimationFrame(this.raf); this.commit(); }
  touch() { this.v.update(x => x + 1); }
  private frame(t: number) {
    const dt = Math.min(100, t - this.last); this.last = t;
    if (this.mode() === 'real') {
      const n = this.net.evs.length ? this.net.evs[this.net.evs.length - 1].id : 0, storm = this.net.storm;
      this.net.run(this.net.t + dt * this.speed(), 6000);
      const fresh = this.net.flights.filter(f => f.id > this.seen);
      if (fresh.length) { this.seen = fresh[fresh.length - 1].id; const g = new Map(this.glow()); for (const f of fresh) g.set(f.link, t); this.glow.set(g); }
      if (this.glow().size && [...this.glow().values()].some(x => t - x > 260)) this.glow.set(new Map([...this.glow()].filter(([, x]) => t - x <= 260)));
      this.net.flights = [];
      if (storm !== this.net.storm) this.touch();
      if ((this.net.evs[this.net.evs.length - 1]?.id ?? 0) !== n) this.publish();
    } else {
      this.net.flights = [];
      const live = this.flies().filter(f => (f.k = Math.min(1, (t - f.t0) / this.dur())) < 1);
      if (this.flies().length) this.flies.set(live.length ? [...this.flies()] : []);
      if (this.playing() && !live.length && t > this.wait) this.step();
    }
    if (t - this.poll > 400) { this.poll = t; this.touch(); this.commit(); }
  }
  private dur() { return this.reduced() ? 1 : 750 / this.speed(); }
  private publish() { const l = this.net.evs; if (l.length === this.evN && !l.length) return; this.evN = l.length; this.events.set(l.filter(e => this.shows(e)).slice(-400)); }
  shows = (e: Ev) => (e.from !== e.to || e.notes.length > 0) && !this.hidden().has(group(e.proto));

  // ---------- Modo de simulación ----------
  setMode(m: 'real' | 'sim') {
    if (m === this.mode()) return;
    this.mode.set(m); this.playing.set(false); this.flies.set([]); this.ev.set(null); this.net.flights = [];
    if (m === 'sim') this.clearEvents();
  }
  clearEvents() { this.net.evs = []; this.net.flights = []; this.events.set([]); this.ev.set(null); this.flies.set([]); }
  toggleProto(p: string) { const s = new Set(this.hidden()); if (!s.delete(p)) s.add(p); this.hidden.set(s); this.publish(); }
  /** Avanza hasta la próxima trama visible. Las que llegan en el mismo instante se muestran juntas. */
  step(): boolean {
    const e = this.net.step(this.shows, 35000);
    if (!e) { this.playing.set(false); this.publish(); this.touch(); this.say('No queda tráfico por mostrar. Genera un ping o abre una página.'); return false; }
    const all = [e]; while (this.net.next <= e.t + 1e-6 && all.length < 60) { const n = this.net.evs[this.net.evs.length - 1]?.id ?? 0; this.net.tick(); all.push(...this.net.evs.filter(x => x.id > n && this.shows(x))); }
    const t0 = performance.now(), move = all.filter(x => x.from !== x.to);
    this.flies.set(move.map(x => ({ id: x.id, from: x.from, to: x.to, proto: x.proto, drop: !!x.drop, t0, k: 0 })));
    this.wait = t0 + (move.length ? this.dur() + 120 : 500 / this.speed());
    this.publish(); this.ev.set(all.find(x => x.drop) ?? all[0]); this.touch();
    return true;
  }

  // ---------- Historial y guardado ----------
  /** Guarda si cambió algo de la configuración, venga de donde venga. */
  commit() {
    const s = JSON.stringify(this.net.save());
    if (s === this.snap) { if (this.net.facts.length !== this.factN) { this.factN = this.net.facts.length; this.persist({ topo: JSON.parse(s), facts: this.net.facts }); } return; }
    this.undoL.push(this.snap); if (this.undoL.length > 60) this.undoL.shift();
    this.redoL = []; this.snap = s; this.marks(); this.persist({ topo: JSON.parse(s), facts: this.net.facts });
  }
  private factN = 0;
  private marks() { this.canUndo.set(this.undoL.length > 0); this.canRedo.set(this.redoL.length > 0); }
  private jump(from: string[], to: string[]) { this.commit(); const s = from.pop(); if (!s) return; to.push(this.snap); const f = this.net.facts; this.load({ topo: JSON.parse(s), facts: f }, true); const x = this.sel(); if (x && !this.net.devs.has(x.id) && !this.net.links.some(l => l.id === x.id)) this.sel.set(null); if (this.termFor() && !this.net.devs.has(this.termFor()!)) this.termFor.set(null); this.marks(); this.persist({ topo: JSON.parse(s), facts: f }); }
  undo() { this.commit(); this.jump(this.undoL, this.redoL); }
  redo() { this.jump(this.redoL, this.undoL); }
  say(text: string, bad = false) { this.msg.set({ text, bad }); clearTimeout(this.msgT); this.msgT = setTimeout(() => this.msg.set(null), 6500); }

  // ---------- Edición ----------
  dev(id: string | null | undefined): Dev | undefined { return id ? this.net.devs.get(id) : undefined; }
  selDev = () => { this.v(); const s = this.sel(); return s?.k === 'dev' ? this.net.devs.get(s.id) : undefined; };
  selLink = (): Link | undefined => { this.v(); const s = this.sel(); return s?.k === 'link' ? this.net.links.find(l => l.id === s.id) : undefined; };
  add(kind: Kind, x: number, y: number) { const d = this.net.add(kind, Math.round(x / 10) * 10, Math.round(y / 10) * 10); this.sel.set({ k: 'dev', id: d.id }); this.touch(); this.commit(); return d; }
  remove() {
    const s = this.sel(); if (!s) return;
    if (s.k === 'dev') { this.net.remove(s.id); this.terms.delete(s.id); if (this.termFor() === s.id) this.termFor.set(null); }
    else if (s.k === 'link') this.net.unlink(s.id); else this.net.notes = this.net.notes.filter(n => n.id !== s.id);
    this.sel.set(null); this.touch(); this.commit();
  }
  connect(c: Exclude<Cable, 'wifi'> | 'auto', a: { d: string; i?: string }, b: { d: string; i?: string }): boolean {
    const A = this.dev(a.d)!, B = this.dev(b.d)!; let ai = a.i, bi = b.i, k = c;
    if (k === 'auto') { const g = this.net.suggest(A, B); if (!g) { this.say(`No quedan puertos compatibles libres entre ${A.g.name} y ${B.g.name}.`, true); return false; } k = g.c; ai = g.ai; bi = g.bi; }
    const e = this.net.connect(k, a.d, ai!, b.d, bi!);
    if (e) { this.say(e, true); return false; }
    this.sel.set({ k: 'link', id: this.net.links[this.net.links.length - 1].id }); this.touch(); this.commit(); return true;
  }
  power(d: Dev) { d.on = !d.on; if (d.on) reboot(this.net, d); else this.net.refresh(); this.terms.delete(d.id); this.touch(); this.commit(); }
  term(id: string): Term | null {
    const d = this.dev(id); if (!d || !(SPEC[d.kind].ios || SPEC[d.kind].host)) return null;
    let t = this.terms.get(id);
    if (!t) { t = SPEC[d.kind].ios ? new Cli(this.net, d) : new Shell(this.net, d); this.terms.set(id, t); if (t instanceof Cli) t.start(); }
    return t;
  }
  openTerm(id: string) { if (this.term(id)) this.termFor.set(id); }
  /** Envía un ping entre dos equipos elegidos en el lienzo. */
  quickPing(a: string, b: string) {
    const A = this.dev(a)!, B = this.dev(b)!, ip = B.ifs.map((i: Iface) => (i.rt?.up ? a4(i)?.a : undefined)).find(Boolean) ?? B.ifs.map(i => a4(i)?.a).find(Boolean);
    if (!ip) return this.say(`${B.g.name} no tiene dirección IP.`, true);
    this.say(this.mode() === 'sim' ? `Ping de ${A.g.name} a ${B.g.name} listo. Avanza paso a paso para seguirlo.` : `Enviando ping de ${A.g.name} a ${B.g.name} (${ip})…`);
    let n = 0; const net = this.net;
    const go = () => probe(net, A, ip, {}, r => {
      if (net !== this.net) return;
      if (!r.ok && r.kind === 'timeout' && ++n < 2) return go();
      net.facts.push({ dev: A.g.name, cmd: 'ping ' + ip, ok: r.ok });
      const w = net.drops.get(r.tag);
      this.say(r.ok ? `${B.g.name} respondió en ${r.ms < 1 ? 'menos de 1' : Math.round(r.ms)} ms.${n ? ' El primer intento se perdió mientras se resolvía ARP.' : ''}` : `Sin respuesta. ${w ? `En ${w.dev}: ${w.text}` : 'Revisa el camino de ida y el de vuelta.'}`, !r.ok);
    });
    go();
  }
}
export const protoColor = (p: string) => (p === 'ARP' || p === 'NDP' ? 'var(--p2)' : p.startsWith('ICMP') ? 'var(--p1)' : ['TCP', 'HTTP', 'HTTPS', 'FTP', 'Telnet', 'SSH', 'DNS'].includes(p) ? 'var(--p3)' : 'var(--p4)');
export { protoOf };

// ---------- Laboratorios propios y avance ----------
export interface Own { id: string; name: string; at: number; topo: Topo }
export const own = {
  all: (): Own[] => Object.values(store.get<Record<string, Own>>('redes.sim.labs', {})).sort((a, b) => b.at - a.at),
  get: (id: string): Own | undefined => store.get<Record<string, Own>>('redes.sim.labs', {})[id],
  put: (o: Own) => { const l = store.get<Record<string, Own>>('redes.sim.labs', {}); l[o.id] = o; store.set('redes.sim.labs', l); },
  del: (id: string) => { const l = store.get<Record<string, Own>>('redes.sim.labs', {}); delete l[id]; store.set('redes.sim.labs', l); },
};
export interface Prog { ok: boolean[]; done?: boolean; hints: number[]; seen?: boolean; at: number }
/** Avance de las prácticas, guardado en este navegador. */
export const progress = signal<Record<string, Prog>>(store.get('redes.sim.avance', {}));
export function setProgress(id: string, p: Partial<Prog>) { progress.update(a => ({ ...a, [id]: { ...{ ok: [], hints: [] }, ...a[id], ...p, at: Date.now() } })); store.set('redes.sim.avance', progress()); }
export function forget(id: string) { progress.update(a => { const b = { ...a }; delete b[id]; return b; }); store.set('redes.sim.avance', progress()); }
export const practiceState = { get: (id: string) => store.get<Saved | null>('redes.sim.p.' + id, null), set: (id: string, s: Saved | null) => { if (s) store.set('redes.sim.p.' + id, s); else try { localStorage.removeItem('redes.sim.p.' + id); } catch { /* sin almacenamiento */ } } };
/** Comprueba que un archivo importado sea una topología de este simulador. */
export function readTopo(text: string): Topo | null {
  try {
    const t = JSON.parse(text) as Topo;
    if (t.v !== 1 || !Array.isArray(t.devs) || !Array.isArray(t.links) || t.devs.length > 200) return null;
    if (!t.devs.every(d => typeof d.id === 'string' && Object.hasOwn(SPEC, d.kind) && Number.isFinite(d.x) && Number.isFinite(d.y) && typeof d.g?.name === 'string' && Array.isArray(d.ifs))) return null;
    const has = (e: { d: string; i: string }) => t.devs.some(d => d.id === e.d && d.ifs.some(i => i.n === e.i));
    if (!t.links.every(l => has(l.a) && has(l.b))) return null;
    Net.from(t); return { ...t, notes: t.notes ?? [] };
  } catch { return null; }
}
