import { Component, computed, signal } from '@angular/core';

const B = [1, 0, 0, 1, 1, 0, 1, 0], sig = (x: number) => (B[Math.min(7, Math.floor(x / 80))] ? 1 : -1), noise = (x: number) => .9 * Math.sin(x / 17) + .7 * Math.sin(x / 41 + 2);
/** Señal diferencial en un par trenzado. */
@Component({
  selector: 'lab-twist',
  template: `<div class="lab"><svg viewBox="0 0 640 340" role="img" [attr.aria-label]="tw() ? 'El ruido se cancela' : 'Queda ruido en el resultado'">@for (r of rows(); track r.n; let i = $index) { <text x="0" [attr.y]="24 + i * 112">{{ r.n }}</text><path [class.r]="i === 2" [attr.d]="r.d" /> }</svg>
    <div class="two"><label class="field"><span>Ruido exterior <output>{{ k() }} %</output></span><input type="range" min="0" max="100" [value]="k()" (input)="k.set(+$any($event.target).value)"></label><label class="check"><input type="checkbox" [checked]="tw()" (change)="tw.set(!tw())">Hilos trenzados</label></div>
    <p class="say" aria-live="polite">{{ tw() ? 'El ruido afecta por igual a los dos hilos. Al restar, desaparece, y la señal queda con el doble de altura.' : 'Sin trenzar, un hilo está más cerca de la fuente y recibe más ruido que el otro. La resta ya no lo elimina.' }}</p></div>`,
  styles: `svg{width:100%;height:auto;margin-bottom:.8rem}path{fill:none;stroke:var(--ink-2);stroke-width:2.4}.r{stroke:var(--acc);stroke-width:4}.two{align-items:end}svg text{font-size:14px;font-weight:600}@media(max-width:680px){svg text{font-size:26px}}`,
})
export class TwistLab {
  protected readonly k = signal(70);
  protected readonly tw = signal(true);
  protected readonly rows = computed(() => {
    const k = this.k() / 100, far = this.tw() ? 1 : .35, line = (f: (x: number) => number, y: number, h: number) => 'M' + Array.from({ length: 321 }, (_, i) => `${i * 2} ${(y - f(i * 2) * h).toFixed(1)}`).join('L');
    return [{ n: 'Hilo 1: señal y ruido', d: line(x => sig(x) + noise(x) * k, 72, 15) }, { n: 'Hilo 2: señal invertida y ruido', d: line(x => -sig(x) + noise(x) * k * far, 184, 15) }, { n: 'Resultado de la resta', d: line(x => 2 * sig(x) + noise(x) * k * (1 - far), 298, 13) }];
  });
}
