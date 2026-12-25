import { Component, computed, signal } from '@angular/core';

const f = (x: number) => 0.62 * Math.sin(x * 9.5) + 0.33 * Math.sin(x * 23 + 1);
/** Muestreo y cuantización de una onda. */
@Component({
  selector: 'lab-sound',
  template: `<div class="lab"><svg viewBox="0 0 640 220" role="img" [attr.aria-label]="n() + ' mediciones con ' + b() + ' bits cada una'"><path class="w" [attr.d]="wave" /><path class="s" [attr.d]="stair()" /></svg>
    <p class="k"><i></i> Sonido original <i class="b"></i> Lo que queda guardado</p>
    <div class="two"><label class="field"><span>Mediciones en este tramo <output>{{ n() }}</output></span><input type="range" min="6" max="96" [value]="n()" (input)="n.set(+$any($event.target).value)"></label>
      <label class="field"><span>Bits por medición <output>{{ b() }}</output></span><input type="range" min="1" max="8" [value]="b()" (input)="b.set(+$any($event.target).value)"></label></div>
    <p class="say" aria-live="polite">Hay {{ lv() }} niveles posibles y el tramo ocupa <strong>{{ n() * b() }} bits</strong>. {{ msg() }}</p></div>`,
  styles: `svg{width:100%;height:auto;background:var(--bg);border-radius:8px}path{fill:none;stroke-width:3}.w{stroke:var(--ink-2);stroke-opacity:.6}.s{stroke:var(--acc)}.k{font-size:.92rem;margin:.6rem 0 1rem!important}.k i{display:inline-block;width:22px;height:4px;background:var(--ink-2);vertical-align:middle}.k .b{background:var(--acc);margin-left:1rem}`,
})
export class SoundLab {
  protected readonly n = signal(16);
  protected readonly b = signal(3);
  protected readonly lv = computed(() => 2 ** this.b());
  protected readonly wave = 'M' + Array.from({ length: 161 }, (_, i) => `${i * 4} ${(110 - f(i / 160) * 100).toFixed(1)}`).join('L');
  protected readonly stair = computed(() => {
    const n = this.n(), l = this.lv() - 1, w = 640 / n;
    return 'M' + Array.from({ length: n }, (_, i) => { const q = (Math.round(((f((i + .5) / n) + 1) / 2) * l) / l) * 2 - 1, y = (110 - q * 100).toFixed(1); return `${(i * w).toFixed(1)} ${y}L${((i + 1) * w).toFixed(1)} ${y}`; }).join('L');
  });
  protected readonly msg = computed(() => (this.n() < 14 ? 'Con tan pocas mediciones se pierden las vibraciones rápidas, o sea, los sonidos agudos.' : this.b() < 4 ? 'El ritmo se conserva, pero los saltos son bruscos y se oirían como ruido.' : 'El resultado sigue de cerca al original.'));
}
