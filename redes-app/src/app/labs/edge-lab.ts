import { Component, computed, signal } from '@angular/core';

/** Cuánto avanza un vehículo antes de reaccionar, según dónde se decide. */
@Component({
  selector: 'lab-edge',
  template: `<div class="lab"><div class="two"><label class="field"><span>Velocidad <output>{{ v() }} km/h</output></span><input type="range" min="10" max="130" step="5" [value]="v()" (input)="v.set(+$any($event.target).value)"></label>
      <label class="field"><span>Ida y vuelta a la nube <output>{{ ms() }} ms</output></span><input type="range" min="20" max="600" step="10" [value]="ms()" (input)="ms.set(+$any($event.target).value)"></label></div>
    <svg viewBox="0 0 640 150" role="img" [attr.aria-label]="'Decidiendo en el auto avanza ' + d(10) + ' metros; en la nube, ' + d(10 + ms()) + ' metros'">
      @for (r of rows(); track r.n; let i = $index) { <text x="0" [attr.y]="22 + i * 74">{{ r.n }}: {{ r.m }} m</text><rect class="bg" x="0" [attr.y]="32 + i * 74" width="640" height="26" rx="5" /><rect [class.far]="i" x="0" [attr.y]="32 + i * 74" [attr.width]="r.w" height="26" rx="5" /> }</svg>
    <p class="say" aria-live="polite">Decidir en la nube agrega <strong>{{ extra() }} metros</strong> antes de empezar a frenar. {{ ms() > 200 ? 'Y si la red se corta, la orden no llega nunca.' : 'Aun con buena red, esa distancia puede ser la diferencia entre frenar a tiempo o no.' }}</p></div>`,
  styles: `svg{width:100%;height:auto;margin-top:1rem}rect{fill:var(--ok);transition:width .2s}.far{fill:var(--bad)}.bg{fill:var(--bg)}svg text{font-size:15px;font-weight:600}@media(max-width:680px){svg text{font-size:24px}}`,
})
export class EdgeLab {
  protected readonly v = signal(60);
  protected readonly ms = signal(150);
  private readonly m = (t: number) => (this.v() / 3.6) * (t / 1000);
  protected readonly d = (t: number) => this.m(t).toFixed(1);
  protected readonly extra = computed(() => this.d(this.ms()));
  protected readonly rows = computed(() => [{ n: 'Decide el auto (10 ms)', t: 10 }, { n: 'Decide la nube', t: 10 + this.ms() }].map(r => ({ n: r.n, m: this.d(r.t), w: Math.max(4, (this.m(r.t) / 22.1) * 640) })));
}
