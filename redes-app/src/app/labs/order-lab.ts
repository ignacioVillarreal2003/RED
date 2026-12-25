import { Component, computed, signal } from '@angular/core';
import { Player } from '../ui/player';

const S = [{ n: 'Llegan en orden', o: [1, 2, 3, 4, 5, 6] }, { n: 'Llegan desordenados', o: [1, 3, 2, 5, 4, 6] }, { n: 'Se pierde el 3', o: [1, 2, 4, 5, 6, 3] }];
/** Cómo el receptor ordena segmentos y qué acuse de recibo envía. */
@Component({
  selector: 'lab-order',
  imports: [Player],
  template: `<div class="lab"><div class="row" role="group" aria-label="Situación">@for (s of S; track s.n; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="k() === i" (click)="k.set(i); at.set(0)">{{ s.n }}</button> }</div>
    <div class="b"><section><h4>Llegó ahora</h4><p class="c"><i class="new">{{ now() }}</i>@if (k() === 2 && now() === 3) { <small>retransmitido</small> }</p></section>
      <section><h4>Espera en el búfer</h4><p class="c">@for (x of hold(); track x) { <i class="w">{{ x }}</i> } @empty { <small>Nada</small> }</p></section>
      <section><h4>Entregado al programa</h4><p class="c">@for (x of done(); track x) { <i>{{ x }}</i> }</p></section></div>
    <p class="a">Acuse de recibo: <b class="num">«espero el {{ next() }}»</b></p>
    <app-player [total]="6" [(at)]="at" [delay]="2600" />
    <p class="say" aria-live="polite"><strong>{{ msg()[0] }}</strong> {{ msg()[1] }}</p></div>`,
  styles: `.b{display:grid;grid-template-columns:1fr 1.3fr 2.2fr;gap:.6rem;margin:1.1rem 0 .8rem}section{background:var(--bg);border-radius:12px;padding:.8rem;min-width:0}h4{margin:0 0 .5rem!important;font-size:.98rem}.c{margin:0!important;display:flex;flex-wrap:wrap;gap:.35rem;align-items:center;min-height:40px}i{font:650 1.05rem var(--mono);width:36px;height:38px;display:grid;place-items:center;border-radius:8px;background:var(--acc);color:var(--bg)}.w{background:none;color:var(--ink);border:2px dashed var(--ink-2)}.new{background:none;color:var(--acc);border:2px solid var(--acc)}small{color:var(--ink-2);font-size:.88rem}.a{margin:0 0 1rem!important}.a b{color:var(--acc)}@media(max-width:680px){.b{grid-template-columns:minmax(0,1fr)}}`,
})
export class OrderLab {
  protected readonly S = S;
  protected readonly k = signal(1);
  protected readonly at = signal(0);
  protected readonly now = computed(() => S[this.k()].o[this.at()]);
  private upTo(i: number) { const got = new Set(S[this.k()].o.slice(0, i + 1)); let n = 1; while (got.has(n)) n++; return { got, n }; }
  protected readonly next = computed(() => this.upTo(this.at()).n);
  protected readonly done = computed(() => Array.from({ length: this.next() - 1 }, (_, i) => i + 1));
  protected readonly hold = computed(() => [...this.upTo(this.at()).got].filter(x => x >= this.next()).sort((a, b) => a - b));
  protected readonly msg = computed<[string, string]>(() => {
    const x = this.now(), n = this.next(), prev = this.at() ? this.upTo(this.at() - 1).n : 1;
    if (n === prev) return [`Falta el ${n}.`, `El ${x} queda guardado, pero no se entrega. El acuse repite el mismo número, y esa insistencia le avisa al origen que algo no llegó.`];
    if (n - prev > 1) return ['Se completó el hueco.', `Con el ${x}, el programa recibe de una vez del ${prev} al ${n - 1}, en orden.` + (this.k() === 2 ? ' Solo se repitió un segmento.' : ' No hizo falta repetir nada.')];
    return ['Era el esperado.', n === 7 ? 'Con este se completa el envío.' : `Se entrega enseguida y el acuse avanza al ${n}.`];
  });
}
