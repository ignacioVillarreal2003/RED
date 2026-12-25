import { Component, computed, signal } from '@angular/core';

/** Tres bytes forman un color. */
@Component({
  selector: 'lab-rgb',
  template: `<div class="lab two"><div>@for (c of N; track c; let i = $index) { <label class="field"><span>{{ c }} <output>{{ v()[i] }}</output></span><input type="range" min="0" max="255" [value]="v()[i]" (input)="set(i, +$any($event.target).value)"></label> }</div>
    <div class="o"><div class="sw" [style.background]="css()" role="img" [attr.aria-label]="'Color ' + hex()"></div><p class="num">{{ bin() }}</p><p>En diseño web se escribe <strong class="num">{{ hex() }}</strong></p></div></div>`,
  styles: `.field{margin-bottom:.7rem}.sw{height:110px;border-radius:8px;border:1px solid var(--line);margin-bottom:.7rem}.o .num{overflow-wrap:anywhere}`,
})
export class RgbLab {
  protected readonly N = ['Rojo', 'Verde', 'Azul'];
  protected readonly v = signal([255, 164, 104]);
  protected readonly css = computed(() => `rgb(${this.v().join(' ')})`);
  protected readonly bin = computed(() => this.v().map(x => x.toString(2).padStart(8, '0')).join(' '));
  protected readonly hex = computed(() => '#' + this.v().map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase());
  protected set(i: number, n: number) { this.v.update(a => a.map((x, k) => (k === i ? n : x))); }
}
