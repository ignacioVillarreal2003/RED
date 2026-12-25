import { Component, computed, signal } from '@angular/core';

/** La señal se debilita con la distancia y los repetidores la regeneran. */
@Component({
  selector: 'lab-repeater',
  template: `<div class="lab"><svg viewBox="0 0 640 210" role="img" [attr.aria-label]="ok() ? 'La señal llega legible' : 'La señal se pierde en el ruido'"><rect class="noise" x="0" y="160" width="640" height="50" /><text x="632" y="192" text-anchor="end">Ruido</text>
      <path [class.lost]="!ok()" [attr.d]="path()" />@for (x of reps(); track x) { <line [attr.x1]="x" [attr.x2]="x" y1="24" y2="160" /><circle [attr.cx]="x" cy="24" r="9" /> }</svg>
    <div class="two"><label class="field"><span>Longitud del enlace <output>{{ km() }} km</output></span><input type="range" min="20" max="600" step="20" [value]="km()" (input)="km.set(+$any($event.target).value)"></label>
      <label class="field"><span>Repetidores <output>{{ n() }}</output></span><input type="range" min="0" max="6" [value]="n()" (input)="n.set(+$any($event.target).value)"></label></div>
    <p class="say" aria-live="polite"><strong>{{ ok() ? 'Llega bien.' : 'Se pierde.' }}</strong> Cada tramo mide {{ seg() }} km y al final queda el {{ left() }} de la potencia. {{ ok() ? 'El receptor distingue la señal del ruido, así que puede reconstruir los bits.' : 'La señal cae por debajo del ruido y ya no hay nada que recuperar: acorta los tramos agregando repetidores.' }}</p></div>`,
  styles: `svg{width:100%;height:auto;margin-bottom:.8rem;background:var(--bg);border-radius:8px}path{fill:none;stroke:var(--acc);stroke-width:4;stroke-linejoin:round}.lost{stroke:var(--bad)}.noise{fill:var(--ink-2);fill-opacity:.16}line{stroke:var(--ink-2);stroke-dasharray:4 5}circle{fill:var(--ink)}svg text{font-size:14px}@media(max-width:680px){svg text{font-size:27px}}`,
})
export class RepeaterLab {
  protected readonly km = signal(300);
  protected readonly n = signal(0);
  private readonly len = computed(() => this.km() / (this.n() + 1));
  protected readonly seg = computed(() => Math.round(this.len()));
  private readonly db = computed(() => this.len() * 0.2);
  protected readonly ok = computed(() => this.db() <= 28);
  protected readonly left = computed(() => { const p = 100 * 10 ** (-this.db() / 10); return p >= 1 ? p.toFixed(0) + ' %' : p >= .001 ? p.toFixed(3) + ' %' : 'casi nada'; });
  protected readonly reps = computed(() => Array.from({ length: this.n() }, (_, i) => ((i + 1) * 640) / (this.n() + 1)));
  protected readonly path = computed(() => { const k = this.n() + 1, w = 640 / k, y = Math.min(206, 24 + (this.db() / 28) * 136); return 'M' + Array.from({ length: k }, (_, i) => `${i * w} 24L${(i + 1) * w} ${y}`).join('L'); });
}
