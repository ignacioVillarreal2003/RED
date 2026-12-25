import { Component, computed, signal } from '@angular/core';

const V = [5, 10, 25, 50, 100, 300, 500, 1000, 2500, 10000];
export const speed = (m: number) => (m >= 1000 ? `${m / 1000} Gbps` : `${m} Mbps`);
/** El enlace más lento limita toda la ruta. */
@Component({
  selector: 'lab-path',
  template: `<div class="lab">
    <svg viewBox="0 0 640 120" preserveAspectRatio="none" role="img" aria-label="Capacidad de cada tramo, representada por su ancho">
      @for (i of ix(); track $index; let k = $index) { <rect [class.min]="V[i] === min()" [attr.x]="k * 213.3" [attr.y]="60 - w(i) / 2" width="213.4" [attr.height]="w(i)" /> }
      <rect class="flow" x="0" [attr.y]="60 - w(minIx()) / 4" width="640" [attr.height]="w(minIx()) / 2" />
    </svg>
    <div class="g">@for (n of names; track n; let k = $index) { <label class="field"><span>{{ n }} <output>{{ speed(V[ix()[k]]) }}</output></span><input type="range" min="0" [max]="V.length - 1" [value]="ix()[k]" (input)="set(k, +$any($event.target).value)"></label> }</div>
    <p class="say" aria-live="polite">El máximo posible de punta a punta es <strong>{{ speed(min()) }}</strong>. {{ why() }}</p></div>`,
  styles: `svg{width:100%;height:120px;margin-bottom:1rem}rect{fill:color-mix(in oklab,var(--acc) 28%,var(--soft));transition:height .25s,y .25s}.min{fill:color-mix(in oklab,var(--acc) 55%,var(--soft))}.flow{fill:var(--acc)}.g{display:grid;grid-template-columns:repeat(3,1fr);gap:1.4rem}@media(max-width:680px){.g{grid-template-columns:1fr}}`,
})
export class PathLab {
  protected readonly V = V;
  protected readonly speed = speed;
  protected readonly names = ['Wi-Fi de tu casa', 'Conexión con el ISP', 'Enlace del servidor'];
  protected readonly ix = signal([5, 4, 9]);
  protected readonly minIx = computed(() => Math.min(...this.ix()));
  protected readonly min = computed(() => V[this.minIx()]);
  protected readonly w = (i: number) => 12 + i * 11;
  protected readonly why = computed(() => {
    const slow = this.names.filter((_, k) => this.ix()[k] === this.minIx());
    return slow.length === 3 ? 'Los tres tramos están igualados, así que ninguno desperdicia capacidad.' : slow.length === 2 ? 'Hay dos tramos igual de lentos: mejorar solo uno no cambiaría nada.' : `El límite está en: ${slow[0]}. Ampliar los otros tramos no daría ni un bit más por segundo.`;
  });
  protected set(k: number, v: number) { this.ix.update(a => a.map((x, i) => (i === k ? v : x))); }
}
