import { Component, DestroyRef, ElementRef, afterNextRender, computed, inject, input, signal, viewChild } from '@angular/core';
import { Pen } from './pen';
import type { Stage } from './stage';
import { COLORS, Ctl, Env, Palette, Vals, Viz, clamp } from './viz';

/** Muestra una visualización con sus controles, pasos, piezas y mediciones. Solo trabaja mientras está a la vista. */
@Component({
  selector: 'app-viz',
  template: `@let d = def();
    <div class="viz" [class.flat]="!d.scene" [class.small]="small()" #box>
      <div class="cv" #cv [style.height.px]="full() ? null : height()">
        <canvas #canvas role="img" [attr.aria-label]="d.alt" [attr.tabindex]="d.scene ? 0 : null" [class.d3]="d.scene" (keydown)="arrows($event)" (pointerdown)="down($event)" (pointermove)="drag($event)" (pointerup)="up($event)" (pointercancel)="held = null"></canvas>
        <div class="lb" #layer aria-hidden="true"></div>
        @if (state() !== 'lista') { <p class="wait">{{ state() === 'falla' ? 'Este navegador no puede mostrar gráficos en 3D. La explicación de abajo cubre lo mismo.' : 'Preparando la escena…' }}</p> }
      </div>
        <div class="tb">
          @if (moves()) { <button type="button" (click)="playing.set(!playing())" [attr.aria-label]="playing() ? 'Pausar' : 'Reanudar'" [title]="playing() ? 'Pausar' : 'Reanudar'"><svg viewBox="0 0 24 24"><path [attr.d]="playing() ? 'M8 5v14M16 5v14' : 'M7 5l12 7-12 7z'" /></svg></button> }
          <button type="button" (click)="reset()" aria-label="Volver a empezar" title="Volver a empezar"><svg viewBox="0 0 24 24"><path d="M5 12a7 7 0 1 0 2.200-5.100M7 3v4h4" /></svg></button>
          @if (d.scene) { <button type="button" (click)="stage?.near(.8)" aria-label="Acercar" title="Acercar"><svg viewBox="0 0 24 24"><path d="M12 6v12M6 12h12" /></svg></button><button type="button" (click)="stage?.near(1.25)" aria-label="Alejar" title="Alejar"><svg viewBox="0 0 24 24"><path d="M6 12h12" /></svg></button> }
          <button type="button" (click)="expand()" [attr.aria-label]="full() ? 'Salir de pantalla completa' : 'Pantalla completa'" [title]="full() ? 'Salir de pantalla completa' : 'Pantalla completa'"><svg viewBox="0 0 24 24"><path [attr.d]="full() ? 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5' : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'" /></svg></button>
        </div>
      <div class="pn">
        @if (d.steps; as st) {
          <div class="row nav"><button class="btn" type="button" [disabled]="step() === 0" (click)="goto(step() - 1)">Anterior</button><button class="btn pri" type="button" [disabled]="step() === st.length - 1" (click)="goto(step() + 1)">Siguiente</button><button class="btn" type="button" (click)="auto() ? auto.set(false) : playAll()">{{ auto() ? 'Detener' : 'Reproducir' }}</button><span class="num">{{ step() + 1 }} / {{ st.length }}</span></div>
        }
        @if (ctls().length) { <div class="ctl">
          @for (c of ctls(); track c.id) {
            @switch (c.k) {
              @case ('range') { <label class="field"><span>{{ c.label }} <output>{{ c.fmt ? c.fmt(vals()[c.id]) : vals()[c.id] }}</output></span><input type="range" [min]="c.min" [max]="c.max" [step]="c.step ?? 1" [value]="vals()[c.id]" [attr.aria-valuetext]="c.fmt ? c.fmt(vals()[c.id]) : null" (input)="put(c, +$any($event.target).value)"></label> }
              @case ('pick') { <label class="field"><span>{{ c.label }}</span><select (change)="put(c, $any($event.target).value)">@for (o of c.opts; track o[0]) { <option [value]="o[0]" [selected]="vals()[c.id] === o[0]">{{ o[1] }}</option> }</select></label> }
              @case ('flag') { <label class="check"><input type="checkbox" [checked]="vals()[c.id]" (change)="put(c, $any($event.target).checked)">{{ c.label }}</label> }
              @case ('do') { <button class="btn" type="button" (click)="act(c)">{{ c.label }}</button> }
            }
          }
        </div> }
        @if (outs().length) { <dl>@for (o of outs(); track o[0]) { <div><dt>{{ o[0] }}</dt><dd class="num">{{ o[1] }}</dd></div> }</dl> }
        @if (parts().length) { <div class="row pt" role="group" aria-label="Piezas">@for (p of parts(); track p.id) { <button class="btn" type="button" [attr.aria-pressed]="sel() === p.id" (click)="select(p.id)">{{ p.name }}</button> }</div> }
        @if (note(); as n) { <p class="say" aria-live="polite"><strong>{{ n[0] }}</strong> {{ n[1] }}</p> }
        @if (said()) { <p class="say">{{ said() }}</p> }
      </div>
    </div>`,
  styles: `:host{display:block}
    .viz{position:relative;display:flex;flex-direction:column}.flat{padding-top:3rem}.cv{position:relative;overflow:hidden}
    canvas{position:absolute;inset:0;width:100%;height:100%;display:block}.d3{cursor:grab;touch-action:pan-y}.d3:active{cursor:grabbing}.d3:focus-visible{outline-offset:-3px}
    .lb{position:absolute;inset:0;pointer-events:none;overflow:hidden}
    .lb ::ng-deep span{position:absolute;left:0;top:0;white-space:nowrap;font-size:.86rem;font-weight:650;line-height:1.3;color:var(--ink);background:color-mix(in srgb,var(--soft) 78%,transparent);padding:.05rem .4rem;border-radius:5px;will-change:transform}
    .small .lb ::ng-deep span{font-size:.72rem;padding:0 .25rem}
    .wait{position:absolute;inset:0;display:grid;place-items:center;margin:0;padding:1.5rem;text-align:center;color:var(--ink-2)}
    .tb{position:absolute;top:.4rem;right:.7rem;display:flex;gap:.15rem}.tb button{border:0;background:none;width:38px;height:38px;border-radius:8px;display:grid;place-items:center;color:var(--ink-2)}.tb button:hover{background:var(--bg);color:var(--ink)}
    .tb svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
    .pn{padding:1rem 1.25rem 1.25rem;display:grid;gap:1rem}.pn:empty{display:none}
    .ctl{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,245px),1fr));gap:.9rem 1.5rem;align-items:end}.ctl .btn{justify-self:start}.ctl output{white-space:nowrap}
    dl{display:flex;flex-wrap:wrap;gap:.7rem 2rem;margin:0;border-top:1px solid var(--line);padding-top:1rem}dt{margin:0;font-weight:400;font-size:.93rem;color:var(--ink-2)}dd{margin:0;font-size:1.12rem}
    .say{margin:0!important;min-height:4.2rem}.pt{gap:.45rem}.pt .btn{min-height:36px;padding:.3rem .7rem;font-size:.95rem}
    .viz:fullscreen{background:var(--soft);height:100dvh}.viz:fullscreen .cv{flex:1;min-height:0}.viz:fullscreen .pn{max-height:42dvh;overflow:auto;width:min(100%,72rem);margin:0 auto}`,
})
export class VizPlayer {
  readonly def = input.required<Viz>();
  private readonly box = viewChild.required<ElementRef<HTMLElement>>('box');
  private readonly cv = viewChild.required<ElementRef<HTMLElement>>('cv');
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly layer = viewChild.required<ElementRef<HTMLElement>>('layer');

  protected readonly state = signal<'carga' | 'lista' | 'falla'>('carga');
  protected readonly playing = signal(true);
  protected readonly auto = signal(false);
  protected readonly step = signal(0);
  protected readonly sel = signal('');
  protected readonly vals = signal<Vals>({});
  protected readonly outs = signal<[string, string][]>([]);
  protected readonly said = signal('');
  protected readonly full = signal(false);
  protected readonly small = signal(false);
  protected readonly height = computed(() => (this.small() ? this.def().hm ?? 380 : this.def().h ?? 440));
  protected readonly moves = computed(() => !!(this.def().tick || this.def().steps));
  protected readonly ctls = computed(() => (this.def().ctl ?? []).filter(c => !c.if || c.if(this.vals())));
  protected readonly parts = computed(() => (this.def().parts ?? []).filter(p => !p.if || p.if(this.vals())));
  protected readonly note = computed<[string, string] | null>(() => {
    const d = this.def(), p = this.parts().find(x => x.id === this.sel()), s = d.steps?.[this.step()];
    return p?.info ? [`${p.name}.`, p.info] : s ? [`${s.t}.`, s.x] : d.parts && !d.say ? ['Elige una pieza', 'en la escena o en la lista para saber qué hace.'] : null;
  });

  protected stage?: Stage;
  protected held: { x: number; y: number; far: number } | null = null;
  private pen?: Pen;
  private s: unknown;
  private frame?: (s: unknown, v: Vals, e: Env) => void;
  private readonly e: Env = { t: 0, step: 0, u: 0, k: 0, sel: '', w: 0, h: 0, small: false };
  private raf = 0; private last = 0; private polled = 0; private seen = false; private dead = false;

  constructor() {
    afterNextRender(() => void this.start());
    inject(DestroyRef).onDestroy(() => { this.dead = true; cancelAnimationFrame(this.raf); this.off.forEach(f => f()); this.stage?.destroy(); });
  }
  private readonly off: (() => void)[] = [];

  private async start() {
    const d = this.def(), canvas = this.canvas().nativeElement, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.vals.set(Object.fromEntries((d.ctl ?? []).filter(c => c.k !== 'do').map(c => [c.id, (c as { v: unknown }).v])));
    if (still) this.playing.set(false);
    try {
      if (d.scene) {
        const { Stage } = await import('./stage');
        if (this.dead) return;
        this.stage = new Stage(canvas, this.layer().nativeElement, this.palette());
        this.stage.view(d.cam ?? [25, 30, 14], d.look);
      } else this.pen = new Pen(canvas.getContext('2d')!, this.palette());
    } catch { this.state.set('falla'); return; }
    const measure = () => {
      const w = this.cv().nativeElement.clientWidth; this.small.set(w < 560);
      const h = this.cv().nativeElement.clientHeight; if (!w || !h) return;
      this.e.w = w; this.e.h = h; this.e.small = w < 560;
      if (this.stage) this.stage.size(w, h); else { const r = Math.min(devicePixelRatio, 2); canvas.width = w * r; canvas.height = h * r; canvas.getContext('2d')!.setTransform(r, 0, 0, r, 0, 0); this.pen!.w = w; this.pen!.h = h; }
      if (this.frame || this.pen) this.show(0);
    };
    this.build(); this.state.set('lista');
    const ro = new ResizeObserver(measure); ro.observe(this.cv().nativeElement);
    const io = new IntersectionObserver(x => { this.seen = x.at(-1)!.isIntersecting; this.wake(); }, { rootMargin: '80px' }); io.observe(canvas);
    const repaint = () => { const p = this.palette(); if (this.pen) this.pen.pal = p; this.stage?.theme(p); this.show(0); };
    const mo = new MutationObserver(repaint); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const mq = matchMedia('(prefers-color-scheme: dark)'); mq.addEventListener('change', repaint);
    const fs = () => { this.full.set(document.fullscreenElement === this.box().nativeElement); }; document.addEventListener('fullscreenchange', fs);
    void document.fonts?.ready.then(() => !this.dead && this.show(0));
    this.off.push(() => ro.disconnect(), () => io.disconnect(), () => mo.disconnect(), () => mq.removeEventListener('change', repaint), () => document.removeEventListener('fullscreenchange', fs));
    measure();
  }

  /** Resuelve los colores del tema tal como los ve esta parte de la página. */
  private palette(): Palette {
    const el = document.createElement('i'); this.box().nativeElement.append(el);
    const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!; c.canvas.width = c.canvas.height = 1;
    const hex = (css: string) => { el.style.color = css; c.fillStyle = getComputedStyle(el).color; c.fillRect(0, 0, 1, 1); const p = c.getImageData(0, 0, 1, 1).data; return '#' + [p[0], p[1], p[2]].map(x => x.toString(16).padStart(2, '0')).join(''); };
    const p = Object.fromEntries(COLORS.map(n => [n, hex(`var(--${n})`)])) as Palette;
    p.body = hex('light-dark(#ffffff,#5a6b79)'); p['body-2'] = hex('light-dark(#c4ced6,#33424e)'); el.remove(); return p;
  }
  private build() {
    const d = this.def(); this.s = d.init?.(this.vals()); this.e.t = 0; this.e.u = 0; this.e.k = 0;
    if (this.stage) { this.stage.clear(); this.frame = d.scene!(this.stage, this.s, this.vals()) as typeof this.frame; }
    this.poll();
  }

  private wake() { cancelAnimationFrame(this.raf); if (this.seen && !this.dead) { this.last = performance.now(); this.raf = requestAnimationFrame(this.loop); } }
  private readonly loop = (now: number) => {
    const dt = clamp((now - this.last) / 1000, 0, .05); this.last = now;
    const d = this.def(), e = this.e;
    if (this.playing()) {
      e.t += dt; e.u += dt; const len = d.steps?.[e.step].d ?? 3; e.k = clamp(e.u / len);
      if (this.auto() && e.u > len + 2.2) { if (e.step < d.steps!.length - 1) this.goto(e.step + 1, true); else this.auto.set(false); }
      d.tick?.(this.s, dt, this.vals(), e);
    }
    this.show(dt); if (now - this.polled > 160) { this.polled = now; this.poll(); }
    this.raf = requestAnimationFrame(this.loop);
  };
  private show(dt: number) {
    const d = this.def(), v = this.vals(); if (!this.e.w) return;
    if (this.stage) { this.frame?.(this.s, v, this.e); this.stage.render(dt); } else if (this.pen) { this.pen.clear(); d.draw!(this.pen, this.s, v, this.e); }
  }
  private poll() {
    const d = this.def(), o = d.out?.(this.s, this.vals(), this.e) ?? [], t = d.say?.(this.s, this.vals(), this.e) ?? '';
    if (JSON.stringify(o) !== JSON.stringify(this.outs())) this.outs.set(o); if (t !== this.said()) this.said.set(t);
  }

  protected put(c: Ctl, x: unknown) { this.vals.update(v => ({ ...v, [c.id]: x })); if (c.reset) this.build(); if (!this.playing()) this.nudge(); this.poll(); this.show(0); }
  /** En pausa, avanza un segundo para que el cambio se vea. */
  private nudge() { const d = this.def(); for (let i = 0; i < 20; i++) d.tick?.(this.s, .05, this.vals(), this.e); }
  protected act(c: Ctl) { if (c.k !== 'do') return; const v = { ...this.vals() }; c.run(this.s, v); this.vals.set(v); this.playing.set(true); this.poll(); this.show(0); }
  protected select(id: string) { const n = this.sel() === id ? '' : id; this.sel.set(n); this.e.sel = n; this.def().pick?.(id, this.s, this.vals()); this.poll(); this.show(0); }
  protected goto(i: number, keep = false) { this.step.set(i); this.e.step = i; this.e.u = 0; this.e.k = 0; this.sel.set(''); this.e.sel = ''; if (!keep) { this.auto.set(false); this.playing.set(true); } }
  protected playAll() { if (this.step() === this.def().steps!.length - 1) this.goto(0); this.auto.set(true); this.playing.set(true); }
  protected reset() { this.goto(0, true); this.auto.set(false); this.build(); this.show(0); }
  protected expand() { if (document.fullscreenElement) void document.exitFullscreen(); else void this.box().nativeElement.requestFullscreen?.(); }

  protected down(ev: PointerEvent) { if (this.stage) this.held = { x: ev.clientX, y: ev.clientY, far: 0 }; }
  protected drag(ev: PointerEvent) {
    if (!this.held || !this.stage) return;
    const dx = ev.clientX - this.held.x, dy = ev.clientY - this.held.y; this.held = { x: ev.clientX, y: ev.clientY, far: this.held.far + Math.abs(dx) + Math.abs(dy) };
    if (this.held.far > 4) { this.canvas().nativeElement.setPointerCapture(ev.pointerId); this.stage.turn(dx * .008, dy * .006); }
  }
  protected up(ev: PointerEvent) {
    const h = this.held; this.held = null; if (!h || h.far > 6 || !this.stage) return;
    const id = this.stage.hit(ev.offsetX, ev.offsetY); if (id && this.parts().some(p => p.id === id)) this.select(id);
  }
  protected arrows(ev: KeyboardEvent) {
    const m: Record<string, [number, number]> = { ArrowLeft: [.2, 0], ArrowRight: [-.2, 0], ArrowUp: [0, .12], ArrowDown: [0, -.12] }, k = m[ev.key];
    if (k && this.stage) { ev.preventDefault(); this.stage.turn(...k); }
  }
}
