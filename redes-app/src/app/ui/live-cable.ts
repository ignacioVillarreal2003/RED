import { Component, DestroyRef, ElementRef, afterNextRender, inject, signal, viewChild } from '@angular/core';
import { ICONS } from './icons';

const PAIRS = [ICONS.laptop, ICONS.phone, ICONS.tv, ICONS.house].map((icon, i) => ({ n: i + 1, icon, y0: 206 + i * 16, y1: 50 + i * 120, bits: [0, 1, 2] }));
const X0 = 440, X1 = 44, STEPS = 120;
const ease = (t: number) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;

/** Cable de la portada: los pares se destrenzan, giran y llevan bits hasta cuatro equipos. */
@Component({
  selector: 'app-live-cable',
  template: `
    <svg #svg viewBox="0 0 640 460" preserveAspectRatio="xMinYMid meet" aria-hidden="true">
      @for (p of pairs; track p.n) {
        <g class="pair" [attr.data-mod]="p.n">
          <path class="w-edge" /><path class="w-white" /><path class="w-solid" />
          @for (b of p.bits; track b) { <g class="bit"><circle r="12" /><text text-anchor="middle" dy="5">0</text></g> }
          <g class="dev"><rect x="-34" y="-34" width="68" height="68" rx="16" /><path transform="translate(-22 -22) scale(1.1)" [attr.d]="p.icon" /></g>
        </g>
      }
      <path class="jk" d="M2400 192H430a10 10 0 0 0-10 10v56a10 10 0 0 0 10 10H2400z" />
    </svg>
    <button type="button" (click)="toggle()"><svg viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="playing() ? 'M8 6v12M16 6v12' : 'M8 5l11 7-11 7z'" /></svg><span class="sr">{{ playing() ? 'Pausar animación' : 'Reproducir animación' }}</span></button>`,
  styles: `
    :host{display:block;position:relative}svg{display:block;width:100%;height:100%;overflow:visible}
    .jk{fill:var(--ink)}
    .bit circle{fill:var(--bg);stroke:var(--acc);stroke-width:2}.bit text{fill:var(--acc);font:700 14px var(--mono)}
    .dev rect{fill:var(--tint);stroke:var(--acc);stroke-width:2}.dev path{fill:none;stroke:var(--acc);stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
    button{position:absolute;left:0;bottom:-3rem;width:40px;height:40px;display:grid;place-items:center;border:0;background:none;border-radius:50%;color:var(--ink-2)}button:hover{background:var(--soft);color:var(--ink)}
    button svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}`,
})
export class LiveCable {
  protected readonly pairs = PAIRS;
  protected readonly playing = signal(true);
  private readonly svg = viewChild.required<ElementRef<SVGSVGElement>>('svg');
  private time = 0;
  private last = 0;
  private frame = 0;
  private visible = true;
  private parts: { lines: SVGPathElement[]; bits: SVGGElement[]; texts: SVGTextElement[]; dev: SVGGElement }[] = [];

  constructor() {
    const destroy = inject(DestroyRef);
    // Los atributos se escriben directamente: a 60 cuadros por segundo no conviene pasar por la detección de cambios.
    afterNextRender(() => {
      const el = this.svg().nativeElement;
      this.parts = [...el.querySelectorAll('.pair')].map(g => ({
        lines: [...g.querySelectorAll<SVGPathElement>(':scope > path')],
        bits: [...g.querySelectorAll<SVGGElement>('.bit')],
        texts: [...g.querySelectorAll<SVGTextElement>('.bit text')],
        dev: g.querySelector<SVGGElement>('.dev')!,
      }));
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { this.time = 6; this.playing.set(false); }
      this.draw();
      const io = new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; this.run(); });
      io.observe(el);
      destroy.onDestroy(() => { io.disconnect(); this.visible = false; cancelAnimationFrame(this.frame); });
    });
  }

  protected toggle() { this.playing.update(p => !p); this.run(); }

  private run() {
    cancelAnimationFrame(this.frame);
    if (!this.playing() || !this.visible) return;
    this.last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(.05, Math.max(0, now - this.last) / 1000);
      this.last = now;
      this.time += dt;
      this.draw();
      this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }

  private draw() {
    const T = this.time;
    this.parts.forEach((part, i) => {
      const p = PAIRS[i], grown = ease((T - .15 - i * .14) / 1.3), sway = Math.sin(T * .9 + i * 1.7) * 14;
      /** Centro del par en t (0 = cable, 1 = equipo), con balanceo. */
      const at = (t: number): [number, number] => {
        const u = 1 - t, a = 3 * u * u * t, b = 3 * u * t * t;
        const x = u ** 3 * X0 + a * 280 + b * 250 + t ** 3 * X1;
        const y = u ** 3 * p.y0 + a * (p.y0 + sway * .6) + b * (p.y1 - sway) + t ** 3 * p.y1;
        return [x, y];
      };
      let d1 = '', d2 = '', prev = at(0);
      const steps = Math.max(2, Math.round(STEPS * grown));
      for (let k = 0; k <= steps; k++) {
        const t = (k / steps) * grown, q = at(t), n = k ? prev : at(.005);
        const vx = k ? q[0] - n[0] : n[0] - q[0], vy = k ? q[1] - n[1] : n[1] - q[1], len = Math.hypot(vx, vy) || 1;
        const off = Math.sin(t * (15 + p.n) * Math.PI - T * 2.2) * 8, ox = (-vy / len) * off, oy = (vx / len) * off, c = k ? 'L' : 'M';
        d1 += `${c}${(q[0] + ox).toFixed(1)} ${(q[1] + oy).toFixed(1)}`;
        d2 += `${c}${(q[0] - ox).toFixed(1)} ${(q[1] - oy).toFixed(1)}`;
        prev = q;
      }
      part.lines[0].setAttribute('d', d2); part.lines[1].setAttribute('d', d2); part.lines[2].setAttribute('d', d1);

      let hit = 0;
      part.bits.forEach((g, b) => {
        const run = (T - 1.7 - i * .3) * (.2 + i * .018) - b / 3, lap = Math.floor(run), f = run - lap;
        // Dos pares reciben y dos envían.
        const t = i % 2 ? 1 - f : f, [x, y] = at(t), show = run < 0 ? 0 : Math.min(1, f * 9, (1 - f) * 9);
        g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${show.toFixed(2)})`);
        const bit = (lap * 7 + b * 5 + i * 3) % 4 < 2 ? '0' : '1';
        if (part.texts[b].textContent !== bit) part.texts[b].textContent = bit;
        if (run >= 0) hit = Math.max(hit, 1 - (1 - t) * 7);
      });
      const pop = ease((T - 1.1 - i * .14) / .5);
      part.dev.setAttribute('transform', `translate(${X1} ${p.y1}) scale(${(pop * (1 + Math.max(0, hit) * .13)).toFixed(3)})`);
    });
  }
}
