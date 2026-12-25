import { Component, computed, signal } from '@angular/core';

const B = [1, 0, 1, 1, 0, 1, 0, 1], D = [50, 200, 400, 800, 1500, 3000];
/** Ensanchamiento de los pulsos de luz según el tipo de fibra. */
@Component({
  selector: 'lab-mode',
  template: `<div class="lab"><div class="row" role="group" aria-label="Tipo de fibra"><button class="btn" type="button" [attr.aria-pressed]="mm()" (click)="mm.set(true)">Multimodo</button><button class="btn" type="button" [attr.aria-pressed]="!mm()" (click)="mm.set(false)">Monomodo</button></div>
    <svg viewBox="0 0 640 330" role="img" [attr.aria-label]="ok() ? 'Los pulsos llegan separados' : 'Los pulsos llegan mezclados'">
      <rect class="cl" y="4" width="640" height="86" rx="6" /><rect class="co" [attr.y]="mm() ? 17 : 41" width="640" [attr.height]="mm() ? 60 : 12" />@for (r of rays(); track $index) { <path class="ray" [attr.d]="r" /> }
      <text y="122">Pulsos que salen</text><path class="in" [attr.d]="wave(9)" transform="translate(0 200)" />
      <text y="232">Pulsos que llegan</text><path class="out" [class.no]="!ok()" [attr.d]="wave(w())" transform="translate(0 310)" /></svg>
    <label class="field"><span>Largo de la fibra <output>{{ D[i()] < 1000 ? D[i()] + ' m' : D[i()] / 1000 + ' km' }}</output></span><input type="range" min="0" max="5" [value]="i()" (input)="i.set(+$any($event.target).value)"></label>
    <p class="say" aria-live="polite">{{ msg() }}</p></div>`,
  styles: `svg{display:block;width:100%;height:auto;margin:1rem 0}.cl{fill:color-mix(in oklab,var(--ink-2) 22%,var(--bg))}.co{fill:var(--bg)}.ray{fill:none;stroke:var(--acc);stroke-width:2.6;opacity:.8}.in,.out{fill:var(--tint);stroke:var(--ink-2);stroke-width:2.5}.out{stroke:var(--acc);stroke-width:3.5}.no{stroke:var(--bad)}svg text{font-size:14px;font-weight:600}@media(max-width:680px){svg text{font-size:24px}}`,
})
export class ModeLab {
  protected readonly D = D;
  protected readonly mm = signal(true);
  protected readonly i = signal(1);
  protected readonly w = computed(() => 9 + (this.mm() ? D[this.i()] / 26 : D[this.i()] / 1500));
  protected readonly ok = computed(() => !this.mm() || D[this.i()] <= 400);
  protected readonly rays = computed(() => {
    if (!this.mm()) return ['M0 47H640'];
    return [0, 80, 160].map(s => { if (!s) return 'M0 47H640'; let p = 'M0 47', x = s / 2, u = true; for (; x < 640 + s; x += s, u = !u) p += `L${x} ${u ? 17 : 77}`; return p; });
  });
  protected wave(w: number) {
    const c = B.map((b, k) => (b ? 40 + k * 80 : null)).filter((x): x is number => x !== null);
    return 'M0 0' + Array.from({ length: 161 }, (_, k) => { const x = k * 4; return `L${x} ${(-66 * Math.min(1.15, c.reduce((a, m) => a + (9 / w) ** .55 * Math.exp(-((x - m) ** 2) / (2 * w * w)), 0))).toFixed(1)}`; }).join('') + 'L640 0Z';
  }
  protected readonly msg = computed(() => {
    if (!this.mm()) return 'La luz tiene un solo camino, así que cada pulso llega casi igual que como salió. Por eso esta fibra se usa entre ciudades.';
    return this.ok() ? 'La luz toma varios caminos y unos son más largos que otros. Cada pulso se ensancha un poco, pero todavía se distinguen.' : 'Los rayos de un pulso llegan cuando ya empezó el siguiente. El receptor no puede saber dónde hubo un cero.';
  });
}
