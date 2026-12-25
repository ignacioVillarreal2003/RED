import { Component, computed, input, signal } from '@angular/core';

/** `t`: lo que se ve; `n`: nombre de la parte; `d`: explicación; `w`: ancho relativo; `c`: color propio (1 a 4, los pares del cable). */
export interface Part { t: string; n: string; d: string; w?: number; c?: 1 | 2 | 3 | 4 }
const C = ['var(--p1)', 'var(--p2)', 'var(--p3)', 'var(--p4)'];
/** Algo formado por partes (una dirección, un paquete): cada una se puede seleccionar. */
@Component({
  selector: 'app-anatomy',
  template: `<div class="lab"><div class="a" [class.blocks]="blocks()" role="group" [attr.aria-label]="label()">
      @for (p of parts(); track $index; let i = $index) { <button type="button" [style.--c]="C[p.c ? p.c - 1 : i % 4]" [style.flex-grow]="blocks() ? (p.w ?? 1) : null" [attr.aria-pressed]="i === s()" [attr.aria-label]="p.n + ': ' + p.t" (click)="s.set(i)">{{ p.t }}</button> }</div>
    <p class="say" aria-live="polite"><strong>{{ cur().n }}.</strong> {{ cur().d }}</p></div>`,
  styles: `.a{display:flex;flex-wrap:wrap;gap:.5rem 2px}button{border:0;background:none;border-bottom:4px solid var(--c);padding:.45rem .3rem;min-height:44px;font:600 1.12rem var(--mono);overflow-wrap:anywhere}button:hover{background:var(--bg)}
    [aria-pressed='true']{background:var(--c)!important;color:var(--bg);border-radius:6px 6px 0 0}
    .blocks{gap:4px}.blocks button{flex-basis:auto;border:1.5px solid var(--c);border-radius:8px;padding:1rem .7rem;font-family:var(--sans);font-size:1rem;background:var(--bg)}.blocks [aria-pressed='true']{border-radius:8px}`,
})
export class Anatomy {
  protected readonly C = C;
  readonly parts = input.required<Part[]>();
  readonly blocks = input(false);
  readonly label = input('Partes');
  protected readonly s = signal(0);
  protected readonly cur = computed(() => this.parts()[this.s()] ?? this.parts()[0]);
}
