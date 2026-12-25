import { Component, computed, signal } from '@angular/core';

const W = 12, H = 8;
/** Paredes: [x1, y1, x2, y2] en unidades de la cuadrícula. */
const WALLS = [[4, 0, 4, 3], [4, 4, 4, 8], [8, 0, 8, 3], [8, 4, 8, 8], [0, 5, 3, 5], [8, 4, 11, 4]];
const cross = (a: number[], b: number[]) => { const o = (px: number, py: number, qx: number, qy: number, rx: number, ry: number) => Math.sign((qx - px) * (ry - py) - (qy - py) * (rx - px)); return o(a[0], a[1], a[2], a[3], b[0], b[1]) !== o(a[0], a[1], a[2], a[3], b[2], b[3]) && o(b[0], b[1], b[2], b[3], a[0], a[1]) !== o(b[0], b[1], b[2], b[3], a[2], a[3]); };
/** Mapa de cobertura de una casa según dónde se pone el router. */
@Component({
  selector: 'lab-place',
  template: `<div class="lab"><div class="row" role="group" aria-label="Banda">@for (b of ['2.4 GHz', '5 GHz']; track b) { <button class="btn" type="button" [attr.aria-pressed]="band() === b" (click)="band.set(b)">{{ b }}</button> }</div>
    <svg viewBox="-1 -1 122 82" role="img" [attr.aria-label]="'Cobertura buena en el ' + good() + ' por ciento de la casa'">@for (q of cells(); track q.k) { <rect class="c" [class.lo]="q.s < 50" [class.no]="q.s < 25" [attr.x]="q.x * 10" [attr.y]="q.y * 10" width="10" height="10" [attr.fill-opacity]="q.s < 25 ? .28 : q.s < 50 ? .35 : q.s / 110" (click)="px.set(q.x); py.set(q.y)" /> }
      <rect class="out" x="0" y="0" width="120" height="80" />@for (w of walls; track $index) { <line [attr.x1]="w[0] * 10" [attr.y1]="w[1] * 10" [attr.x2]="w[2] * 10" [attr.y2]="w[3] * 10" /> }<circle [attr.cx]="px() * 10 + 5" [attr.cy]="py() * 10 + 5" r="3.4" /></svg>
    <div class="two"><label class="field"><span>Posición horizontal del router</span><input type="range" min="0" max="11" [value]="px()" (input)="px.set(+$any($event.target).value)"></label><label class="field"><span>Posición vertical del router</span><input type="range" min="0" max="7" [value]="py()" (input)="py.set(+$any($event.target).value)"></label></div>
    <p class="say" aria-live="polite"><strong>{{ good() }} % de la casa con buena señal.</strong> {{ good() > 85 ? 'Es una buena ubicación: central y con pocas paredes en cada dirección.' : px() < 2 || px() > 9 ? 'En un extremo, buena parte de la señal sale a la calle y los ambientes del otro lado quedan lejos.' : 'Prueba a acercarlo al centro o a alinearlo con las puertas.' }}</p></div>`,
  styles: `svg{width:100%;max-width:560px;height:auto;display:block;margin:1rem 0}.c{fill:var(--acc);cursor:pointer}.lo{fill:var(--ink-2)}.no{fill:var(--bad)}.out{fill:none;stroke:var(--ink);stroke-width:1.4;pointer-events:none}line{stroke:var(--ink);stroke-width:1.4;pointer-events:none}circle{fill:var(--ink);stroke:var(--bg);stroke-width:1.2;pointer-events:none}`,
})
export class PlaceLab {
  protected readonly walls = WALLS;
  protected readonly band = signal('5 GHz');
  protected readonly px = signal(0);
  protected readonly py = signal(0);
  protected readonly cells = computed(() => {
    const hi = this.band() === '5 GHz', X = this.px() + .5, Y = this.py() + .5;
    return Array.from({ length: W * H }, (_, k) => { const x = k % W, y = Math.floor(k / W), d = Math.hypot(x + .5 - X, y + .5 - Y), n = WALLS.filter(w => cross([X, Y, x + .51, y + .52], w)).length; return { k, x, y, s: Math.max(0, 100 - d * (hi ? 5.5 : 4) - n * (hi ? 18 : 9)) }; });
  });
  protected readonly good = computed(() => Math.round((100 * this.cells().filter(c => c.s >= 50).length) / (W * H)));
}
