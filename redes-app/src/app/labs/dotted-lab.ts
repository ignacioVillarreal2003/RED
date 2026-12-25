import { Component, computed, signal } from '@angular/core';

const EX = [{ n: 'La del curso', v: [209, 165, 200, 1] }, { n: 'Una red de casa', v: [192, 168, 0, 10] }, { n: 'Todos ceros', v: [0, 0, 0, 0] }, { n: 'Todos unos', v: [255, 255, 255, 255] }];
/** Los 32 bits de una dirección, en sus tres formas de escribirse. */
@Component({
  selector: 'lab-dotted',
  template: `<div class="lab"><div class="row" role="group" aria-label="Ejemplos">@for (e of EX; track e.n) { <button class="btn" type="button" [attr.aria-pressed]="e.v.join('.') === dec()" (click)="v.set(e.v)">{{ e.n }}</button> }</div>
    <p class="k">Los 32 bits seguidos</p><p class="raw num">{{ raw() }}</p>
    <p class="k">Cuatro octetos</p>
    <div class="o">@for (n of v(); track $index; let i = $index) { <div role="group" [attr.aria-label]="'Octeto ' + (i + 1)" [style.--c]="'var(--p' + (i + 1) + ')'"><div class="b">@for (w of W; track w) { <button type="button" class="num" [attr.aria-pressed]="on(n, w)" [attr.aria-label]="'Octeto ' + (i + 1) + ', bit de valor ' + w" (click)="flip(i, w)">{{ on(n, w) ? 1 : 0 }}</button> }</div><b class="num">{{ n }}</b><small class="num">{{ sum(n) }}</small></div> }</div>
    <p class="k">Decimal con puntos</p><p class="dec num" aria-live="polite">@for (n of v(); track $index; let i = $index) { <span [style.color]="'var(--p' + (i + 1) + ')'">{{ n }}</span>{{ i < 3 ? '.' : '' }} }</p></div>`,
  styles: `.k{margin:1.1rem 0 .3rem!important;color:var(--ink-2);font-size:.95rem}.raw{word-break:break-all;font-size:1.12rem;letter-spacing:.04em}.o{display:grid;grid-template-columns:1fr 1fr;gap:.7rem}.o>div{background:var(--bg);border-radius:10px;padding:.7rem;display:grid;grid-template-columns:1fr auto;gap:.3rem .8rem;align-items:center;border-top:4px solid var(--c)}.b{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:3px}.b button{border:1px solid var(--line);background:none;border-radius:5px;min-height:40px;padding:0;font-size:1.1rem}.b [aria-pressed='true']{background:var(--c);border-color:var(--c);color:var(--bg)}.o b{font-size:1.5rem;min-width:3ch;text-align:right}small{grid-column:1/-1;color:var(--ink-2);font-size:.86rem;min-height:1.4em;line-height:1.4}.dec{display:flex;font-size:clamp(1.5rem,6vw,2.1rem);line-height:1.3;font-weight:650}@media(max-width:680px){.o{grid-template-columns:1fr}}`,
})
export class DottedLab {
  protected readonly EX = EX;
  protected readonly W = [128, 64, 32, 16, 8, 4, 2, 1];
  protected readonly v = signal(EX[0].v);
  protected readonly dec = computed(() => this.v().join('.'));
  protected readonly raw = computed(() => this.v().map(n => n.toString(2).padStart(8, '0')).join(''));
  protected sum(n: number) { return this.W.filter(w => n & w).join(' + ') || '0'; }
  protected on(n: number, w: number) { return (n & w) > 0; }
  protected flip(i: number, w: number) { this.v.update(a => a.map((n, k) => (k === i ? n ^ w : n))); }
}
