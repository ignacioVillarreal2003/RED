import { Component, ElementRef, OnDestroy, computed, effect, inject, input, signal, untracked, viewChild } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Icon, IconName } from '../../ui/icons';
import { Media } from '../../core/media';
import { store } from '../../core/store';
import { MODULES, courseOf } from '../../data/curriculum';
import { CABLES, Kind, SPEC } from '../engine/model';
import { Practice, build } from '../labs/kit';
import { LABS } from '../labs';
import { EXAMPLES } from '../labs/examples';
import { Canvas } from './canvas';
import { Events } from './events';
import { Guide } from './guide';
import { Inspector } from './inspector';
import { DOES, LIMITS } from './scope';
import { EMPTY, Own, Session, Tool, own, practiceState, readTopo, setProgress, progress } from './session';
import { Terminal } from './terminal';

const GROUPS: { name: string; kinds: Kind[] }[] = [
  { name: 'Red', kinds: ['router', 'switch', 'l3switch', 'hub', 'ap', 'home', 'modem', 'isp'] },
  { name: 'Equipos', kinds: ['pc', 'laptop', 'phone', 'server', 'printer'] },
];
/** Laboratorio de redes: área de trabajo libre o práctica guiada, según la dirección. */
@Component({
  selector: 'app-lab', imports: [RouterLink, Icon, Canvas, Events, Guide, Inspector, Terminal], templateUrl: './lab.html', styleUrl: './lab.css',
})
export class LabPage implements OnDestroy {
  /** Identificador de la práctica; vacío en el área libre. */
  readonly id = input<string>();
  /** Los paneles van apilados. Mismo límite que en lab.css. */
  private slim() { return matchMedia('(max-width: 900px)').matches; }
  private readonly media = inject(Media); private readonly router = inject(Router);
  protected readonly GROUPS = GROUPS; protected readonly SPEC = SPEC; protected readonly DOES = DOES; protected readonly LIMITS = LIMITS; protected readonly EXAMPLES = EXAMPLES; protected readonly CABLES = Object.entries(CABLES).filter(([k]) => k !== 'wifi');
  protected readonly s = new Session(() => this.media.reduced(), x => this.persist(x));
  protected readonly practice = signal<Practice | null>(null); protected readonly sibs = signal<Practice[]>([]); protected readonly missing = signal(false);
  protected readonly file = signal<Own>({ id: '', name: 'Mi red', at: 0, topo: EMPTY });
  protected readonly list = signal<Own[]>(own.all());
  protected readonly side = signal<'guide' | 'props' | null>('props');
  protected readonly dock = signal<'term' | 'pkts' | null>(null);
  protected readonly dockH = signal(store.get('redes.sim.dock', 290));
  protected readonly labels = signal(store.get('redes.sim.etq', true)); protected readonly ips = signal(store.get('redes.sim.ips', true));
  protected readonly canvas = viewChild(Canvas); protected readonly guide = viewChild(Guide);
  private readonly dlgFiles = viewChild.required<ElementRef<HTMLDialogElement>>('dfiles'); private readonly dlgScope = viewChild.required<ElementRef<HTMLDialogElement>>('dscope');
  protected readonly course = computed(() => { const p = this.practice(); return p && courseOf(p.mod); });
  protected readonly mod = computed(() => MODULES.find(m => m.n === this.practice()?.mod));
  protected readonly termNow = computed(() => { this.s.v(); const id = this.s.termFor(); return id ? this.s.term(id) : null; });
  protected readonly termDevs = computed(() => { this.s.v(); return [...this.s.net.devs.values()].filter(d => SPEC[d.kind].ios || SPEC[d.kind].host); });
  protected readonly clock = computed(() => { this.s.v(); return (this.s.net.t / 1000).toFixed(1) + ' s'; });
  protected readonly storm = computed(() => { this.s.v(); return this.s.net.storm; });
  protected readonly hint = computed(() => { const t = this.s.tool(); switch (t.t) {
    case 'add': return `Toca el área de trabajo para colocar: ${SPEC[t.kind].label}.`; case 'cable': return t.from ? 'Ahora elige el segundo equipo.' : `${t.c === 'auto' ? 'Cable automático' : CABLES[t.c].label}: elige el primer equipo.`;
    case 'ping': return t.from ? 'Elige el destino del ping.' : 'Elige el equipo que envía el ping.'; case 'delete': return 'Toca lo que quieras eliminar.'; case 'note': return 'Toca donde quieras escribir la nota.'; default: return ''; } });
  constructor() {
    effect(() => { const id = this.id(); untracked(() => void this.open(id)); });
    // En pantallas angostas hay lugar para un solo panel: abrir uno cierra el otro.
    effect(() => { if (this.dock() && this.slim()) untracked(() => this.side.set(null)); });
    effect(() => { if (this.side() && this.slim()) untracked(() => this.dock.set(null)); });
    effect(() => { if (this.s.sel()) untracked(() => { if (!this.slim() || !this.practice()) this.side.set(this.slim() ? this.side() : 'props'); }); });
    this.s.start();
  }
  ngOnDestroy() { this.s.stop(); }
  private live = '';
  private async open(id?: string) {
    if (this.live) this.s.commit(); this.live = ''; this.missing.set(false); this.dock.set(null); this.s.setMode('real');
    if (!id) {
      this.practice.set(null); const l = own.get(store.get('redes.sim.last', '')) ?? own.all()[0];
      this.use(l ?? { id: 'l' + Date.now(), name: 'Mi red', at: Date.now(), topo: EMPTY }); this.side.set(this.slim() ? null : 'props'); return;
    }
    const n = +id.split('-')[0], list = (await LABS[n]?.()) ?? [], p = list.find(x => x.id === id);
    if (this.id() !== id) return;
    if (!p) { this.missing.set(true); return; }
    this.sibs.set(list); this.practice.set(p); this.s.load(practiceState.get(id) ?? { topo: build(p.topo) }); this.live = id; this.side.set('guide'); if (!progress()[id]) setProgress(id, {}); this.fit();
  }
  private fit() { setTimeout(() => this.canvas()?.fit(), 60); }
  private persist(x: { topo: any; facts?: any[] }) {
    if (!this.live) return;
    if (this.practice()) practiceState.set(this.live, x); else { const f = { ...this.file(), at: Date.now(), topo: x.topo }; this.file.set(f); own.put(f); this.list.set(own.all()); }
  }

  // ---------- Topologías propias ----------
  protected use(f: Own) { this.s.commit(); this.live = ''; this.file.set(f); this.s.load({ topo: f.topo }); this.live = f.id; store.set('redes.sim.last', f.id); this.dlgFiles().nativeElement.close(); this.dock.set(null); this.fit(); }
  protected create(name = 'Red nueva', topo = EMPTY) { const f = { id: 'l' + Date.now(), name: this.unique(name), at: Date.now(), topo }; own.put(f); this.list.set(own.all()); this.use(f); }
  private unique(n: string) { const t = own.all().map(x => x.name); if (!t.includes(n)) return n; for (let i = 2; ; i++) if (!t.includes(`${n} ${i}`)) return `${n} ${i}`; }
  protected example(e: (typeof EXAMPLES)[number]) { this.create(e.name, build(e.topo)); }
  protected rename(n: string) { n = n.trim().slice(0, 50); if (!n) return; const f = { ...this.file(), name: n }; this.file.set(f); own.put(f); this.list.set(own.all()); }
  protected drop(f: Own) { if (!confirm(`¿Eliminar la red «${f.name}»? No se puede deshacer.`)) return; own.del(f.id); this.list.set(own.all()); if (f.id === this.file().id) { this.live = ''; const l = own.all()[0]; if (l) this.use(l); else this.create('Mi red'); } }
  protected showFiles() { this.s.commit(); this.list.set(own.all()); this.dlgFiles().nativeElement.showModal(); }
  protected showScope() { this.dlgScope().nativeElement.showModal(); }
  protected backdrop(e: Event) { if (e.target === e.currentTarget) (e.currentTarget as HTMLDialogElement).close(); }
  protected export() { const p = this.practice(), a = document.createElement('a'), u = URL.createObjectURL(new Blob([JSON.stringify(this.s.net.save(), null, 1)], { type: 'application/json' })); a.href = u; a.download = (p ? 'practica-' + p.id : this.file().name.replace(/[^\p{L}\d]+/gu, '-').toLowerCase()) + '.red.json'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); }
  protected async import(i: HTMLInputElement) { const f = i.files?.[0]; i.value = ''; if (!f) return; const t = readTopo(await f.text()); if (!t) { alert('Ese archivo no es una red guardada con este simulador.'); return; } this.create(f.name.replace(/(\.red)?\.json$/, ''), t); }
  protected clone() { const t = this.s.net.save(), n = this.practice()?.title ?? 'Copia de ' + this.file().name; const f = { id: 'l' + Date.now(), name: this.unique(n), at: Date.now(), topo: t }; own.put(f); store.set('redes.sim.last', f.id); if (this.practice()) void this.router.navigateByUrl('/laboratorio'); else this.use(f); }
  protected restart() { const p = this.practice(); if (!p || !confirm('¿Volver a la red inicial de la práctica? Se pierde lo que configuraste.')) return; practiceState.set(p.id, null); this.s.load({ topo: build(p.topo) }); setProgress(p.id, { ok: [] }); this.guide()?.clear(); this.dock.set(null); this.fit(); }

  // ---------- Herramientas ----------
  protected icon(k: Kind) { return SPEC[k].icon as IconName; }
  protected is(t: Tool['t'], x?: string) { const n = this.s.tool(); return n.t === t && (!x || (n.t === 'add' ? n.kind === x : n.t === 'cable' ? n.c === x : true)); }
  protected pick(t: Tool) { const same = this.is(t.t, t.t === 'add' ? t.kind : t.t === 'cable' ? t.c : undefined); this.s.tool.set(same ? { t: 'select' } : t); if (this.slim()) this.side.set(null); }
  protected drag(e: DragEvent, k: Kind) { e.dataTransfer!.setData('text/plain', k); e.dataTransfer!.effectAllowed = 'copy'; this.s.tool.set({ t: 'select' }); }
  /** Con el teclado, coloca el equipo en el centro sin usar el ratón. */
  protected place(e: Event, k: Kind) { e.preventDefault(); const c = this.canvas()!.center(); this.s.add(k, c.x, c.y); }
  protected term(id: string) { this.s.openTerm(id); this.dock.set('term'); }
  protected showDock(d: 'term' | 'pkts') { if (this.dock() === d) { this.dock.set(null); return; } if (d === 'term' && !this.s.dev(this.s.termFor())) { const x = this.s.selDev() ?? this.termDevs()[0]; const t = x && this.termDevs().includes(x) ? x : this.termDevs()[0]; if (!t) { this.s.say('Agrega un equipo con terminal, como una PC o un router.'); return; } this.s.openTerm(t.id); } this.dock.set(d); }
  protected mode(m: 'real' | 'sim') { this.s.setMode(m); if (m === 'sim') this.dock.set('pkts'); }
  protected skip() { this.s.net.run(this.s.net.t + 30000); this.s.net.flights = []; this.s.touch(); this.s.say('Pasaron 30 segundos en la red.'); }
  protected flag(k: 'labels' | 'ips') { this[k].update(x => !x); store.set(k === 'labels' ? 'redes.sim.etq' : 'redes.sim.ips', this[k]()); }
  protected resize(e: PointerEvent) { const y = e.clientY, h = this.dockH(), el = e.target as HTMLElement; el.setPointerCapture(e.pointerId); const m = (x: PointerEvent) => this.size(h + y - x.clientY), u = () => { el.removeEventListener('pointermove', m); el.removeEventListener('pointerup', u); store.set('redes.sim.dock', this.dockH()); }; el.addEventListener('pointermove', m); el.addEventListener('pointerup', u); }
  protected size(h: number) { this.dockH.set(Math.max(130, Math.min(innerHeight - 260, h))); }
}
