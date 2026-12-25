import { Component, computed, signal } from '@angular/core';

const S = [1000, 5000, 20000, 60000, 200000, 1000000, 5000000], MSS = 1460, MAX = 48;
const N = ['Un mensaje de texto largo', 'Un correo corto', 'Un ícono', 'Una foto pequeña', 'Una foto mediana', 'Un documento', 'Una canción'];
const fmt = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');
/** Divide un mensaje en segmentos y compara cuánto se repite al perder uno. */
@Component({
  selector: 'lab-segment',
  template: `<div class="lab"><label class="field"><span>{{ N[i()] }} <output>{{ fmt(size()) }} bytes</output></span><input type="range" min="0" max="6" [value]="i()" (input)="set(+$any($event.target).value)"></label>
    <div class="g" role="group" aria-label="Partes del mensaje">@for (b of shown(); track b) { <button type="button" [class.x]="lost().has(b)" [attr.aria-pressed]="lost().has(b)" [attr.aria-label]="'Perder la parte ' + (b + 1)" (click)="flip(b)">{{ b + 1 }}</button> }@if (n() > MAX) { <span>y {{ fmt(n() - MAX) }} más</span> }</div>
    <dl><div><dt>Partes</dt><dd class="num">{{ fmt(n()) }}</dd></div><div><dt>Encabezados agregados</dt><dd class="num">{{ fmt(n() * 40) }} bytes</dd></div><div><dt>Hay que repetir</dt><dd class="num" [class.bad]="lost().size">{{ fmt(again()) }} bytes</dd></div></dl>
    <p class="say" aria-live="polite">@if (lost().size) { <strong>{{ lost().size === 1 ? 'Se perdió una parte' : 'Se perdieron ' + lost().size + ' partes' }}.</strong> {{ n() > 1 ? 'Se reenvía solo lo que falta. Sin dividir, habría que repetir los ' + fmt(size()) + ' bytes.' : 'El mensaje cabe en una sola parte, así que se repite entero.' }} } @else { Selecciona una parte para que se pierda en el camino. }</p></div>`,
  styles: `.g{display:flex;flex-wrap:wrap;gap:4px;align-items:center;align-content:start;min-height:9.4rem;margin:1rem 0}button{width:44px;height:36px;border:0;border-radius:6px;background:var(--acc);color:var(--bg);font:600 .9rem var(--mono)}button:hover{opacity:.85}.x{background:none;color:var(--bad);border:2px dashed var(--bad)}span{color:var(--ink-2);padding-left:.4rem}.field span{padding:0;color:inherit}
    dl{display:flex;flex-wrap:wrap;gap:.6rem 2.4rem;margin:0!important}dt{font-weight:400!important;color:var(--ink-2);font-size:.93rem;margin:0!important}dd{margin:0!important;font-size:1.1rem}@media(max-width:680px){.g{min-height:14rem}}`,
})
export class SegmentLab {
  protected readonly N = N;
  protected readonly MAX = MAX;
  protected readonly fmt = fmt;
  protected readonly i = signal(2);
  protected readonly lost = signal(new Set<number>());
  protected readonly size = computed(() => S[this.i()]);
  protected readonly n = computed(() => Math.ceil(this.size() / MSS));
  protected readonly shown = computed(() => Array.from({ length: Math.min(this.n(), MAX) }, (_, k) => k));
  /** La última parte puede ser más corta que las demás. */
  protected readonly again = computed(() => [...this.lost()].reduce((a, b) => a + Math.min(MSS, this.size() - b * MSS), 0));
  protected set(v: number) { this.i.set(v); this.lost.set(new Set()); }
  protected flip(b: number) { this.lost.update(s => { const r = new Set(s); if (!r.delete(b)) r.add(b); return r; }); }
}
