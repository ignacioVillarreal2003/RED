import { Component, computed, signal } from '@angular/core';

/** Campo magnético alrededor de uno o dos hilos rectos con corrientes opuestas. Distancias en milímetros. */
export function field(x: number, y: number, gap: number, pair: boolean): [number, number] {
  const one = (cx: number, i: number): [number, number] => { const dx = x - cx, r2 = Math.max(.04, dx * dx + y * y); return [(-i * y) / r2, (i * dx) / r2]; };
  const a = one(pair ? -gap / 2 : 0, 1), b: [number, number] = pair ? one(gap / 2, -1) : [0, 0];
  return [a[0] + b[0], a[1] + b[1]];
}
const S = 32, nf = (n: number, d: number) => n.toLocaleString('es', { maximumFractionDigits: d, minimumFractionDigits: d }).replace(',', '.');
/** Cancelación del campo de un par de hilos. */
@Component({
  selector: 'lab-field',
  template: `<div class="lab"><div class="row" role="group" aria-label="Hilos"><button class="btn" type="button" [attr.aria-pressed]="!pair()" (click)="pair.set(false)">Un hilo solo</button><button class="btn" type="button" [attr.aria-pressed]="pair()" (click)="pair.set(true)">Ida y vuelta juntas</button></div>
    <svg viewBox="-320 -130 640 260" role="img" [attr.aria-label]="'En el cable vecino queda el ' + left() + ' por ciento del campo'">
      @for (a of arrows(); track $index) { <g [attr.transform]="a.t" [style.opacity]="a.o"><path d="M-9 0H9M3 -5L9 0L3 5" /></g> }
      @for (w of wires(); track $index) { <circle class="w" [attr.cx]="w.x" cy="0" [attr.r]="13" [class.back]="w.i < 0" />@if (w.i > 0) { <circle class="d" [attr.cx]="w.x" cy="0" r="4" /> } @else { <path class="d" [attr.d]="'M' + (w.x - 6) + ' -6l12 12m0 -12l-12 12'" /> } }
      <circle class="v" [attr.cx]="far() * S" cy="0" r="15" /><text [attr.x]="far() * S" y="38" text-anchor="middle">Hilo vecino</text></svg>
    <div class="two"><label class="field"><span>Separación entre los dos hilos <output>{{ nf(gap(), 1) }} mm</output></span><input type="range" min="0.9" max="4" step="0.1" [disabled]="!pair()" [value]="gap()" (input)="gap.set(+$any($event.target).value)"></label>
      <label class="field"><span>Distancia al hilo vecino <output>{{ nf(far(), 1) }} mm</output></span><input type="range" min="3" max="9" step="0.5" [value]="far()" (input)="far.set(+$any($event.target).value)"></label></div>
    <p class="say" aria-live="polite">Campo que llega al hilo vecino: <strong class="num">{{ left() }} %</strong> del que produciría un hilo solo. {{ msg() }}</p></div>`,
  styles: `svg{display:block;width:100%;height:auto;margin:1rem 0;background:var(--bg);border-radius:10px}path{fill:none;stroke:var(--acc);stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}.w{fill:var(--p2)}.back{fill:var(--p1)}circle.d{fill:var(--bg)}path.d{stroke:var(--bg);stroke-width:3}.v{fill:none;stroke:var(--ink);stroke-width:3;stroke-dasharray:5 4}svg text{font-size:14px;font-weight:600}@media(max-width:680px){svg text{font-size:29px}}`,
})
export class FieldLab {
  protected readonly S = S;
  protected readonly nf = nf;
  protected readonly pair = signal(true);
  protected readonly gap = signal(1);
  protected readonly far = signal(5);
  protected readonly wires = computed(() => (this.pair() ? [{ x: (-this.gap() / 2) * S, i: 1 }, { x: (this.gap() / 2) * S, i: -1 }] : [{ x: 0, i: 1 }]));
  protected readonly left = computed(() => { const m = (p: boolean) => Math.hypot(...field(this.far(), 0, this.gap(), p)); return nf((100 * m(this.pair())) / m(false), 0); });
  protected readonly arrows = computed(() => {
    const out: { t: string; o: number }[] = [];
    for (let i = -9; i <= 9; i++) for (let j = -3; j <= 3; j++) {
      const x = i * 34, y = j * 36 + 18 * (i % 2 ? 1 : 0); if (Math.abs(y) > 122 || this.wires().some(w => Math.hypot(x - w.x, y) < 24)) continue;
      const [bx, by] = field(x / S, -y / S, this.gap(), this.pair()), m = Math.hypot(bx, by); // en pantalla, y crece hacia abajo
      out.push({ t: `translate(${x} ${y}) rotate(${((Math.atan2(-by, bx) * 180) / Math.PI).toFixed(0)})`, o: Math.min(1, .06 + m * 1.6) });
    }
    return out;
  });
  protected readonly msg = computed(() => !this.pair() ? 'Todo hilo con corriente crea un campo circular a su alrededor. El vecino lo capta: eso es la diafonía.' : this.gap() > 2.5 ? 'Con los hilos separados, sus campos ya no coinciden y se cancelan mal. Es lo que ocurre donde el par está destrenzado.' : 'Las corrientes van en sentidos opuestos y sus campos se restan. Cuanto más juntos están los hilos, menos queda.');
}
