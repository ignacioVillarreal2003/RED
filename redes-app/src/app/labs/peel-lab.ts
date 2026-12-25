import { Component, computed, input, signal } from '@angular/core';

/** `h`: grosor en el dibujo; `f`: relleno. */
const C: Record<'coax' | 'fibra', { n: string; h: number; f: string; d: string }[]> = {
  coax: [
    { n: 'Funda', h: 150, f: 'var(--ink-2)', d: 'Plástico que protege el cable de la humedad, el sol y los golpes.' },
    { n: 'Blindaje', h: 122, f: 'url(#malla)', d: 'Una malla de metal que rodea todo lo demás. Desvía la interferencia que viene de afuera y evita que la señal salga.' },
    { n: 'Aislante', h: 98, f: 'light-dark(#fff,#e8eef2)', d: 'Un plástico que mantiene el núcleo siempre a la misma distancia del blindaje. Si el cable se aplasta, esa distancia cambia y parte de la señal rebota.' },
    { n: 'Núcleo', h: 24, f: '#c8742e', d: 'Un único hilo de cobre rígido. Por aquí viaja la señal.' },
  ],
  fibra: [
    { n: 'Cubierta', h: 150, f: '#e0b400', d: 'La funda exterior. Su color suele indicar el tipo: amarillo para monomodo, celeste verdoso para muchas multimodo.' },
    { n: 'Refuerzo', h: 118, f: 'url(#malla)', d: 'Hilos de aramida, el material de los chalecos antibalas. Soportan los tirones, para que no los reciba el vidrio.' },
    { n: 'Recubrimiento', h: 80, f: 'light-dark(#fff,#e8eef2)', d: 'Una capa de plástico pegada al vidrio que evita rayones y pequeñas fisuras.' },
    { n: 'Revestimiento', h: 46, f: '#a9d3ec', d: 'Vidrio apenas distinto del núcleo. Es la superficie que refleja la luz hacia adentro. Mide 125 micras, casi como un cabello grueso.' },
    { n: 'Núcleo', h: 14, f: '#fff3b0', d: 'El camino de la luz. En una fibra monomodo mide unas 9 micras.' },
  ],
};
/** Vista lateral de un cable al que se le retiran las capas. */
@Component({
  selector: 'lab-peel',
  template: `<div class="lab"><svg viewBox="0 0 640 170" role="img" [attr.aria-label]="'A la vista: ' + cur().n"><defs><pattern id="malla" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="#6d7a85" /><path d="M0 2.5H10M0 7.5H10M2.5 0V10M7.5 0V10" stroke="#c3ccd3" stroke-width="2" /></pattern></defs>
      @for (l of draw(); track l.n) { <rect x="0" [attr.y]="85 - l.h / 2" height="100%" [style.height.px]="l.h" [style.width.px]="l.w" [style.fill]="l.f" rx="5" /> }</svg>
    <label class="field"><span>Capas retiradas <output>{{ k() }}</output></span><input type="range" min="0" [max]="L().length - 1" [value]="k()" (input)="k.set(+$any($event.target).value)"></label>
    <ol>@for (l of L(); track l.n; let i = $index) { <li><button type="button" [class.off]="i < k()" [attr.aria-pressed]="i === k()" (click)="k.set(i)">{{ l.n }}</button></li> }</ol>
    <p class="say" aria-live="polite"><strong>{{ cur().n }}.</strong> {{ cur().d }}</p></div>`,
  styles: `svg{display:block;width:100%;height:auto;margin-bottom:.8rem}svg rect{stroke:var(--ink);stroke-width:1.5;transition:width .5s cubic-bezier(.3,0,.2,1)}pattern rect{stroke:none}ol{list-style:none;display:flex;flex-wrap:wrap;gap:.4rem;padding:0!important;margin:.6rem 0 0!important}li{margin:0!important;padding:0!important}button{border:1px solid var(--line);background:var(--bg);border-radius:8px;min-height:40px;padding:.4rem .8rem}button.off{color:var(--ink-2)}button:hover{border-color:var(--acc)}[aria-pressed='true']{background:var(--acc);color:var(--bg);border-color:var(--acc);font-weight:600}`,
})
export class PeelLab {
  readonly kind = input<'coax' | 'fibra'>('coax');
  protected readonly k = signal(1);
  protected readonly L = computed(() => C[this.kind()]);
  protected readonly cur = computed(() => this.L()[this.k()]);
  /** Las capas de afuera se dibujan al final para que tapen a las demás. */
  protected readonly draw = computed(() => this.L().map((l, i) => ({ ...l, w: i < this.k() ? 110 + i * 100 : 630 })).reverse());
}
