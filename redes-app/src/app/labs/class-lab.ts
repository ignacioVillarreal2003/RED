import { Component, computed, signal } from '@angular/core';

const V = [2, 10, 25, 60, 120, 254, 300, 500, 1000, 2000, 5000, 20000, 60000, 100000, 500000];
const fmt = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, n > 9999 ? ' ' : '');
/** Lo que recibía una organización con clases y lo que recibe sin ellas. */
@Component({
  selector: 'lab-class',
  template: `<div class="lab"><label class="field"><span>Equipos que hay que conectar <output>{{ f(n()) }}</output></span><input type="range" min="0" [max]="V.length - 1" [value]="i()" [attr.aria-valuetext]="f(n())" (input)="i.set(+$any($event.target).value)"></label>
    <div class="c">@for (r of rows(); track r.t) { <section><h4>{{ r.t }}</h4><p class="q">{{ r.p }}</p><div class="b" role="img" [attr.aria-label]="'Se usa el ' + r.u + ' por ciento'"><i [style.width.%]="r.w"></i></div><p><strong class="num">{{ f(r.h) }}</strong> direcciones para equipos</p><p><strong class="num" [class.bad]="r.h - n() > n()">{{ f(r.h - n()) }}</strong> sin usar</p></section> }</div>
    <p class="say" aria-live="polite">{{ msg() }}</p></div>`,
  styles: `.c{display:grid;grid-template-columns:1fr 1fr;gap:.8rem;margin:1.1rem 0}section{background:var(--bg);border-radius:12px;padding:1rem}h4{margin:0!important;font-size:1rem}.q{font-size:1.6rem;font-weight:650;line-height:1.4}.b{height:16px;border-radius:4px;background:color-mix(in oklab,var(--bad) 32%,var(--bg));overflow:hidden;margin:.4rem 0 .6rem}.b i{display:block;height:100%;background:var(--ok)}section p{line-height:1.5}.bad{color:var(--bad)}@media(max-width:680px){.c{grid-template-columns:1fr}}`,
})
export class ClassLab {
  protected readonly V = V;
  protected readonly f = fmt;
  protected readonly i = signal(6);
  protected readonly n = computed(() => V[this.i()]);
  protected readonly rows = computed(() => {
    const n = this.n(), p = 32 - Math.ceil(Math.log2(n + 2)), [c, q] = n <= 254 ? ['C', 24] : n <= 65534 ? ['B', 16] : ['A', 8];
    return [{ t: 'Con clases', p: `Clase ${c}, /${q}`, h: 2 ** (32 - (q as number)) - 2 }, { t: 'Sin clases', p: `Prefijo /${p}`, h: 2 ** (32 - p) - 2 }].map(r => ({ ...r, u: Math.round((100 * n) / r.h), w: Math.max(0.6, (100 * n) / r.h) }));
  });
  protected readonly msg = computed(() => {
    const [a, b] = this.rows(), n = this.n();
    if (a.h === b.h) return 'Con esta cantidad, los dos sistemas dan lo mismo.';
    if (n === 300) return 'Este era el caso típico. Con 300 equipos no alcanzaba una clase C, y la opción siguiente era una clase B, con más de 65 000 direcciones.';
    return `Con clases se entregaban ${fmt(Math.round(a.h / b.h))} veces más direcciones que las que da el prefijo ajustado.`;
  });
}
