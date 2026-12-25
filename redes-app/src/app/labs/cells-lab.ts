import { Component, computed, signal } from '@angular/core';

const X = [80, 200, 320, 440, 560], F = ['A', 'B', 'C', 'A', 'B'];
/** Paso de una celda a otra mientras el teléfono se mueve. */
@Component({
  selector: 'lab-cells',
  template: `<div class="lab"><svg viewBox="0 0 640 250" role="img" [attr.aria-label]="'Conectado a la torre ' + (c() + 1)">@for (x of X; track x; let i = $index) { <g [class.on]="i === c()" [style.--f]="C[F[i]]"><path class="h" [attr.d]="hex(x)" /><path class="tw" [attr.d]="'M' + x + ' 70l-12 40m12 -40l12 40m-17 -16h10'" /><text [attr.x]="x" y="52" text-anchor="middle">{{ F[i] }}</text></g> }
      <line class="sg" [attr.x1]="X[c()]" y1="72" [attr.x2]="p()" y2="140" /><rect class="ph" [attr.x]="p() - 8" y="140" width="16" height="28" rx="3" />
      @for (x of X; track x; let i = $index) { <rect class="bg" [attr.x]="x - 40" y="222" width="80" height="12" rx="3" /><rect [class.best]="i === c()" class="br" [attr.x]="x - 40" y="222" [attr.width]="s(i) * .8" height="12" rx="3" /> }</svg>
    <label class="field"><span>Posición del teléfono <output>torre {{ c() + 1 }}</output></span><input type="range" min="50" max="590" [value]="p()" (input)="move(+$any($event.target).value)"></label>
    <p class="say" aria-live="polite">{{ msg() }}</p></div>`,
  styles: `svg{width:100%;height:auto;margin-bottom:.5rem}.h{fill:var(--f);fill-opacity:.1;stroke:var(--f);stroke-width:2}.on .h{fill-opacity:.32;stroke-width:4}.tw{fill:none;stroke:var(--ink);stroke-width:2.5}.sg{stroke:var(--ink);stroke-width:2.5;stroke-dasharray:3 6;stroke-linecap:round}.ph{fill:var(--ink)}.bg{fill:var(--bg)}.br{fill:var(--ink-2)}.best{fill:var(--acc)}svg text{font-size:18px;font-weight:700}@media(max-width:680px){svg text{font-size:26px}}`,
})
export class CellsLab {
  protected readonly X = X;
  protected readonly F = F;
  protected readonly C: Record<string, string> = { A: 'var(--p1)', B: 'var(--p2)', C: 'var(--p4)' };
  protected readonly p = signal(80);
  protected readonly c = signal(0);
  protected readonly n = signal(0);
  protected readonly s = (i: number) => Math.max(4, 100 - Math.abs(X[i] - this.p()) * .72);
  protected readonly hex = (x: number) => `M${x} 20l60 34v92l-60 34l-60 -34v-92z`;
  protected move(p: number) { this.p.set(p); let b = this.c(); X.forEach((_, i) => { if (this.s(i) > this.s(b) + (b === this.c() ? 8 : 0)) b = i; }); if (b !== this.c()) { this.c.set(b); this.n.update(n => n + 1); } }
  protected readonly msg = computed(() => (this.n() ? `Van ${this.n()} ${this.n() === 1 ? 'traspaso' : 'traspasos'}. El teléfono no cambia apenas otra torre es un poco mejor: espera una diferencia clara, para no ir y venir en el límite.` : 'Mueve el teléfono de una punta a la otra. Las barras muestran con qué fuerza llega cada torre. Las letras indican el grupo de frecuencias.'));
}
