import { Component, computed, input, signal } from '@angular/core';

export interface Era { y: string; t: string; d: string }
/** Línea de tiempo seleccionable. */
@Component({
  selector: 'app-timeline',
  template: `<div class="lab"><div class="t" role="group" [attr.aria-label]="label()">@for (e of items(); track e.y + e.t; let i = $index) { <button type="button" [class.past]="i <= s()" [attr.aria-pressed]="i === s()" (click)="s.set(i)"><b class="num">{{ e.y }}</b><span>{{ e.t }}</span></button> }</div>
    <p class="say" aria-live="polite"><strong>{{ cur().y }}, {{ cur().t }}.</strong> {{ cur().d }}</p></div>`,
  styles: `.t{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr)}button{position:relative;border:0;background:none;padding:1.6rem .3rem .5rem 0;text-align:left;display:grid;align-content:start;gap:.15rem;line-height:1.25;font-size:.93rem;color:var(--ink-2)}b{font-size:1.05rem;color:var(--ink)}
    button::before{content:'';position:absolute;top:.55rem;left:0;right:0;height:3px;background:var(--line)}button.past::before{background:var(--acc)}button::after{content:'';position:absolute;top:.2rem;left:0;width:14px;height:14px;border-radius:50%;background:var(--bg);border:3px solid var(--line)}button.past::after{border-color:var(--acc)}
    [aria-pressed='true']::after{background:var(--acc)}[aria-pressed='true'] b,button:hover b{color:var(--acc)}
    @media(max-width:680px){.t{grid-auto-flow:row}button{padding:.5rem 0 .5rem 2rem}button::before{top:0;bottom:0;left:.4rem;right:auto;width:3px;height:auto}button::after{top:.75rem}}`,
})
export class Timeline {
  readonly items = input.required<Era[]>();
  readonly label = input('Línea de tiempo');
  protected readonly s = signal(0);
  protected readonly cur = computed(() => this.items()[this.s()]);
}
