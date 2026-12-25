import { Component, computed, input } from '@angular/core';

export interface Bar { n: string; v: number; t: string }
/** Barras comparativas; con `log`, cada tramo igual multiplica el valor en lugar de sumarlo. */
@Component({
  selector: 'app-bars',
  template: `<div class="lab"><dl>@for (b of rows(); track b.n) { <div><dt>{{ b.n }}</dt><dd><i [style.width.%]="b.p"></i></dd><dd class="num">{{ b.t }}</dd></div> }</dl>@if (log()) { <p>Escala logarítmica: a igual distancia, el valor se multiplica.</p> }</div>`,
  styles: `dl{margin:0;display:grid;gap:.7rem}dl div{display:grid;grid-template-columns:12rem 1fr 8.5rem;gap:1rem;align-items:center}dt,dd{margin:0!important;line-height:1.3}dt{font-weight:600}dd:nth-child(2){background:var(--bg);height:20px;border-radius:4px;overflow:hidden}i{display:block;height:100%;background:var(--acc);border-radius:4px}p{margin-top:1rem!important;font-size:.9rem;color:var(--ink-2)}@media(max-width:680px){dl div{grid-template-columns:1fr auto;gap:.25rem 1rem}dd:nth-child(2){grid-row:2;grid-column:1/-1;height:14px}}`,
})
export class Bars {
  readonly items = input.required<Bar[]>();
  readonly log = input(false);
  protected readonly rows = computed(() => {
    const v = this.items().map(b => b.v), hi = Math.max(...v), lo = Math.min(...v);
    const f = (x: number) => (this.log() ? 4 + (96 * Math.log(x / lo)) / Math.log(hi / lo) : Math.max(0.6, (100 * x) / hi));
    return this.items().map(b => ({ ...b, p: f(b.v) }));
  });
}
