import { Component, computed, signal } from '@angular/core';

const S: [number, number][] = [[110, 70], [540, 90], [330, 330]], R: [number, number] = [310, 175];
/** Cómo las distancias a varios satélites determinan una posición (vista en dos dimensiones). */
@Component({
  selector: 'lab-gps',
  template: `<div class="lab"><svg viewBox="0 0 640 380" role="img" [attr.aria-label]="n() + ' satélites recibidos'">
      @for (s of sats(); track $index; let i = $index) { <circle class="c" [attr.cx]="s.x" [attr.cy]="s.y" [attr.r]="s.r" /><circle class="s" [attr.cx]="s.x" [attr.cy]="s.y" r="9" /><text [attr.x]="s.x > 450 ? s.x - 15 : s.x + 15" [attr.y]="s.y + 5" [attr.text-anchor]="s.x > 450 ? 'end' : null">Satélite {{ i + 1 }}</text> }
      @for (p of cand(); track $index) { <circle class="p" [attr.cx]="p[0]" [attr.cy]="p[1]" r="8" /> }
      @if (n() >= 3) { <text class="you" [attr.x]="R[0] + 16" [attr.y]="R[1] - 12">Tu teléfono</text> }
    </svg><div class="row" role="group" aria-label="Satélites recibidos">@for (k of [1, 2, 3, 4]; track k) { <button class="btn" type="button" [attr.aria-pressed]="n() === k" (click)="n.set(k)">{{ k }} {{ k === 1 ? 'satélite' : 'satélites' }}</button> }</div>
    <p class="say" aria-live="polite">{{ T[n() - 1] }}</p></div>`,
  styles: `svg{width:100%;height:auto;background:var(--bg);border-radius:8px;margin-bottom:1rem}.c{fill:var(--acc);fill-opacity:.07;stroke:var(--acc);stroke-width:2}.s{fill:var(--ink)}.p{fill:var(--bad);stroke:var(--bg);stroke-width:3}svg text{font-size:15px;font-weight:600;paint-order:stroke;stroke:var(--bg);stroke-width:4px}@media(max-width:680px){svg text{font-size:23px}}`,
})
export class GpsLab {
  protected readonly R = R;
  protected readonly n = signal(1);
  protected readonly T = [
    'Con un satélite, el teléfono sabe a qué distancia está de él, pero no en qué dirección. Podría estar en cualquier punto del círculo.',
    'Dos círculos se cortan en dos puntos. Quedan dos posiciones posibles y no hay forma de elegir entre ellas.',
    'El tercer círculo pasa por uno solo de esos puntos: esa es la posición. En el mundo real, con esferas en lugar de círculos, la idea es la misma.',
    'El cuarto satélite corrige el reloj. El del teléfono es mucho menos exacto que los relojes atómicos de los satélites, y un error de una millonésima de segundo equivale a unos 300 metros.',
  ];
  protected readonly sats = computed(() => S.slice(0, Math.min(3, this.n())).map(([x, y]) => ({ x, y, r: Math.hypot(x - R[0], y - R[1]) })));
  protected readonly cand = computed<[number, number][]>(() => {
    if (this.n() < 2) return [];
    if (this.n() > 2) return [R];
    const [a, b] = S, dx = b[0] - a[0], dy = b[1] - a[1], t = 2 * ((R[0] - a[0]) * dx + (R[1] - a[1]) * dy) / (dx * dx + dy * dy);
    return [R, [2 * a[0] + t * dx - R[0], 2 * a[1] + t * dy - R[1]]];
  });
}
