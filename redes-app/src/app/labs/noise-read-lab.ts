import { Component, computed, signal } from '@angular/core';

const B = [1, 0, 1, 1, 0, 0, 1, 0, 0, 1, 1, 0, 1], W = 640 / B.length;
/** Pérdida aproximada de un cable de categoría 5e a 100 MHz. */
const DB = 22;
/** Ruido fijo, para que el resultado sea siempre el mismo. Su pico cae en el noveno bit. */
const noise = (x: number) => .35 * Math.sin(x / 13 + 1) + .3 * Math.sin(x / 29) + .95 * Math.exp(-(((x - 418) / 26) ** 2)) - .45 * Math.exp(-(((x - 70) / 30) ** 2));
const nf = (n: number, d = 0) => n.toLocaleString('es', { maximumFractionDigits: d, minimumFractionDigits: d }).replace(',', '.');
/** Lo que llega después de perder fuerza y sumar ruido, antes y después de amplificar. */
@Component({
  selector: 'lab-noise-read',
  template: `<div class="lab"><svg viewBox="0 -12 640 440" role="img" [attr.aria-label]="bad() + ' bits leídos mal'">
      <text x="0" y="16">1. Lo que se envía</text>@for (b of B; track $index) { <text class="n" [attr.x]="$index * W + W / 2" y="40" text-anchor="middle">{{ b }}</text> }<path class="g" [attr.d]="d()[0]" />
      <text x="0" y="146">2. Lo que llega</text><path [attr.d]="d()[1]" />
      <text x="0" y="262">3. Lo que ve el receptor, amplificado</text><line x1="0" y1="335" x2="640" y2="335" /><path [attr.d]="d()[2]" />
      @for (r of read(); track $index) { <text class="n" [class.no]="r !== B[$index]" [attr.x]="$index * W + W / 2" y="414" text-anchor="middle">{{ r }}</text> }</svg>
    <div class="two"><label class="field"><span>Largo del cable <output>{{ len() }} m</output></span><input type="range" min="5" max="160" step="5" [value]="len()" (input)="len.set(+$any($event.target).value)"></label>
      <label class="field"><span>Ruido captado <output>{{ mv() }} mV</output></span><input type="range" min="0" max="160" step="5" [value]="mv()" (input)="mv.set(+$any($event.target).value)"></label></div>
    <dl><div><dt>Señal que llega</dt><dd class="num">{{ sig() }} mV de 1000</dd></div><div><dt>Pérdida</dt><dd class="num">{{ loss() }} dB</dd></div><div><dt>Bits leídos mal</dt><dd class="num" [class.bad]="bad()">{{ bad() }}</dd></div></dl>
    <p class="say" aria-live="polite">{{ msg() }}</p></div>`,
  styles: `svg{display:block;width:100%;height:auto;margin-bottom:.8rem}svg text{font-size:14px;font-weight:600}svg .n{font:600 17px var(--mono)}svg .no{fill:var(--bad)}path{fill:none;stroke:var(--acc);stroke-width:3}.g{stroke:var(--ink-2)}line{stroke:var(--ink-2);stroke-dasharray:6 5;stroke-width:1.5}
    dl{display:flex;flex-wrap:wrap;gap:.6rem 2.4rem;margin:1rem 0 0!important}dt{margin:0!important;font-weight:400!important;font-size:.93rem;color:var(--ink-2)}dd{margin:0!important}@media(max-width:680px){svg text{font-size:27px}svg .n{font-size:28px}}`,
})
export class NoiseReadLab {
  protected readonly B = B;
  protected readonly W = W;
  protected readonly len = signal(60);
  protected readonly mv = signal(40);
  private readonly a = computed(() => 1000 * 10 ** (-((DB * this.len()) / 100) / 20));
  protected readonly sig = computed(() => nf(this.a()));
  protected readonly loss = computed(() => nf((DB * this.len()) / 100, 1));
  private y(x: number) { return (B[Math.min(B.length - 1, Math.floor(x / W))] ? 1 : -1) * this.a() + noise(x) * this.mv(); }
  protected readonly read = computed(() => B.map((_, i) => (this.y((i + .5) * W) > 0 ? 1 : 0)));
  protected readonly bad = computed(() => this.read().filter((r, i) => r !== B[i]).length);
  protected readonly d = computed(() => {
    const l = (f: (x: number) => number) => 'M' + Array.from({ length: 321 }, (_, i) => `${i * 2} ${f(Math.min(639.9, i * 2)).toFixed(1)}`).join('L'), a = this.a();
    return [l(x => 84 - (B[Math.floor(x / W)] ? 1 : -1) * 26), l(x => 200 - (this.y(x) / 1160) * 34), l(x => 335 - Math.max(-55, Math.min(55, (this.y(x) / a) * 28)))];
  });
  protected readonly msg = computed(() => this.bad() ? 'Amplificar no ayuda: el ruido crece junto con la señal. En los instantes donde el ruido gana, un 0 se lee como 1 o al revés.' : this.len() > 100 ? 'Todavía se lee bien, pero el margen es mínimo. El estándar no permite confiar en la suerte: su límite de 100 metros vale también para el día con más ruido.' : 'La señal llega más débil, pero muy por encima del ruido. El receptor la amplifica y recupera todos los bits.');
}
