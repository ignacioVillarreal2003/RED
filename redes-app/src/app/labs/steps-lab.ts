import { Component, computed, input, signal } from '@angular/core';
import { Player } from '../ui/player';

export interface StepNode { n: string; s: string }
/** w: nodos que intervienen. k: lo que viaja, en letra de código. */
export interface StepItem { w: number[]; t: string; d: string; k?: string; bad?: boolean }
export interface StepCase { n: string; steps: StepItem[] }
/** Varios casos sobre los mismos equipos, cada uno contado paso a paso. */
@Component({
  selector: 'lab-steps',
  imports: [Player],
  template: `<div class="lab"><div class="row" role="group" [attr.aria-label]="label()">@for (c of cases(); track c.n; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="k() === i" (click)="k.set(i); at.set(0)">{{ c.n }}</button> }</div>
    <ol>@for (n of nodes(); track n.n; let i = $index) { <li [class.now]="cur().w.includes(i)" [class.lost]="cur().bad && cur().w.includes(i)"><b>{{ n.n }}</b><span>{{ n.s }}</span></li> }</ol>
    <p class="k num">{{ cur().k || '—' }}</p>
    <app-player [total]="cases()[k()].steps.length" [(at)]="at" [delay]="3400" />
    <p class="say" aria-live="polite"><strong [class.bad]="cur().bad">{{ cur().t }}</strong> {{ cur().d }}</p></div>`,
  styles: `ol{list-style:none;display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:.5rem;padding:0!important;margin:1rem 0 .7rem!important}li{margin:0!important;border:2px solid var(--line);background:var(--bg);border-radius:10px;padding:.6rem .7rem!important;display:grid;line-height:1.35;align-content:start;min-width:0;overflow-wrap:anywhere}li::before{content:none!important}li span{font-size:.86rem;color:var(--ink-2)}.now{border-color:var(--acc);background:var(--tint)}.lost{border-color:var(--bad);background:var(--bg)}.k{background:var(--bg);border-radius:8px;padding:.6rem .8rem;margin:0 0 1rem!important;font-size:.92rem;overflow-wrap:anywhere;min-height:2.8rem}.say .bad{color:var(--bad)}@media(max-width:400px){ol{grid-template-columns:repeat(2,minmax(0,1fr))}}`,
})
export class StepsLab {
  readonly nodes = input.required<StepNode[]>();
  readonly cases = input.required<StepCase[]>();
  readonly label = input('Situación');
  protected readonly k = signal(0);
  protected readonly at = signal(0);
  protected readonly cur = computed(() => { const s = this.cases()[this.k()].steps; return s[Math.min(this.at(), s.length - 1)]; });
}
