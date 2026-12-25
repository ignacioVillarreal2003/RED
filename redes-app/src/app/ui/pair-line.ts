import { Component, computed, input } from '@angular/core';

export type Pt = [number, number];
/** Dos hilos trenzados que siguen una curva de Bézier cúbica: el motivo visual del curso. */
export function twist(p: [Pt, Pt, Pt, Pt], turns: number, amp: number, steps = 160): [string, string] {
  const a: string[] = [], b: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, u = 1 - t;
    const at = (k: 0 | 1) => u ** 3 * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t ** 3 * p[3][k];
    const dv = (k: 0 | 1) => 3 * u * u * (p[1][k] - p[0][k]) + 6 * u * t * (p[2][k] - p[1][k]) + 3 * t * t * (p[3][k] - p[2][k]);
    const len = Math.hypot(dv(0), dv(1)) || 1, off = Math.sin(t * turns * Math.PI) * amp;
    const nx = (-dv(1) / len) * off, ny = (dv(0) / len) * off;
    a.push(`${(at(0) + nx).toFixed(1)} ${(at(1) + ny).toFixed(1)}`);
    b.push(`${(at(0) - nx).toFixed(1)} ${(at(1) - ny).toFixed(1)}`);
  }
  return ['M' + a.join('L'), 'M' + b.join('L')];
}

@Component({
  selector: 'app-pair-line',
  template: `<svg [attr.viewBox]="'0 0 ' + width() + ' 16'" [style.width.px]="width()" height="16" aria-hidden="true">
    <path class="w-edge" [attr.d]="d()[1]" /><path class="w-white" [attr.d]="d()[1]" /><path class="w-solid" [attr.d]="d()[0]" /></svg>`,
  styles: `:host{display:block;line-height:0;overflow:hidden} svg{max-width:none}`,
})
export class PairLine {
  readonly width = input(120);
  protected readonly d = computed(() => {
    const w = this.width();
    return twist([[0, 8], [w / 3, 8], [(2 * w) / 3, 8], [w, 8]], Math.round(w / 20), 4.5);
  });
}
