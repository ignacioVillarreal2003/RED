import { Component, computed, signal } from '@angular/core';

/** La espera crece de golpe cuando un enlace se acerca a su límite. */
@Component({
  selector: 'lab-queue',
  template: `<div class="lab"><svg viewBox="0 0 640 240" role="img" [attr.aria-label]="'Con ' + u() + ' por ciento de uso, la demora es ' + txt()"><line x1="40" y1="200" x2="630" y2="200" /><line x1="40" y1="10" x2="40" y2="200" /><line class="lim" x1="600" y1="10" x2="600" y2="200" /><path [attr.d]="curve" />
      @if (u() < 100) { <circle [attr.cx]="x(u())" [attr.cy]="y(u())" r="9" /> }<text x="40" y="228">Enlace libre</text><text x="600" y="228" text-anchor="end">Lleno</text><text x="52" y="26">Demora</text></svg>
    <label class="field"><span>Tráfico que quiere pasar por un enlace de 100 Mbps <output>{{ u() }} Mbps</output></span><input type="range" min="0" max="120" [value]="u()" (input)="u.set(+$any($event.target).value)"></label>
    <p class="say" aria-live="polite"><strong>{{ txt() }}.</strong> {{ msg() }}</p></div>`,
  styles: `svg{width:100%;height:auto;margin-bottom:.6rem}line{stroke:var(--ink-2)}.lim{stroke:var(--bad);stroke-dasharray:6 5}path{fill:none;stroke:var(--acc);stroke-width:3.5}circle{fill:var(--acc);stroke:var(--bg);stroke-width:3}svg text{font-size:14px}@media(max-width:680px){svg text{font-size:26px}}`,
})
export class QueueLab {
  protected readonly u = signal(50);
  protected readonly x = (u: number) => 40 + u * 5.6;
  protected readonly y = (u: number) => Math.max(10, 200 - 8 / (1 - u / 100));
  protected readonly curve = 'M' + Array.from({ length: 97 }, (_, i) => `${this.x(i)} ${this.y(i).toFixed(1)}`).join('L');
  protected readonly txt = computed(() => (this.u() >= 100 ? 'La cola no deja de crecer' : `Demora ${(1 / (1 - this.u() / 100)).toFixed(1)} veces la normal`));
  protected readonly msg = computed(() => { const u = this.u(); return u >= 100 ? 'Llega más de lo que puede salir. Cuando la memoria del router se llena, descarta paquetes. Los programas lo notan y reducen su velocidad.' : u > 85 ? 'Todavía sobra algo de capacidad y, sin embargo, casi todos los paquetes encuentran otros delante. Un poco más de tráfico empeora todo de golpe.' : u > 60 ? 'Empiezan a formarse colas en los picos. Una videollamada ya podría notarlo.' : 'La mayoría de los paquetes encuentra el enlace libre y pasa sin esperar.'; });
}
