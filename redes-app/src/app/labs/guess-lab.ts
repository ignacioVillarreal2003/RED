import { Component, computed, signal } from '@angular/core';

/** Por qué :: no puede aparecer dos veces. */
@Component({
  selector: 'lab-guess',
  template: `<div class="lab"><p class="w num">2001:db8<b>::</b>abcd<b>::</b>1234</p>
    <label class="field"><span>Hextetos en cero que supones en el primer :: <output>{{ n() }}</output></span><input type="range" min="1" max="3" [value]="n()" (input)="n.set(+$any($event.target).value)"></label>
    <div class="g num" aria-hidden="true">@for (q of h(); track $index) { <span [class.z]="q === '0'">{{ q }}</span> }</div>
    <p class="say" aria-live="polite">Con {{ n() }} en el primero y {{ 4 - n() }} en el segundo, la dirección sería <strong class="num">{{ h().join(':') }}</strong>. Es una de tres posibles, y nada indica cuál es la correcta.</p></div>`,
  styles: `.w{font-size:clamp(1.15rem,5.4vw,1.7rem);font-weight:650;margin-bottom:1rem!important}.w b{color:var(--bad)}.g{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:5px;margin:1.1rem 0}.g span{background:var(--bg);border:2px solid var(--line);border-radius:7px;text-align:center;padding:.5rem 0;font-weight:650}.g .z{border-color:var(--p2);background:color-mix(in oklab,var(--p2) 20%,var(--bg))}.say strong{overflow-wrap:anywhere}@media(max-width:680px){.g{grid-template-columns:repeat(4,minmax(0,1fr))}}`,
})
export class GuessLab {
  protected readonly n = signal(1);
  protected readonly h = computed(() => ['2001', 'db8', ...Array(this.n()).fill('0'), 'abcd', ...Array(4 - this.n()).fill('0'), '1234'] as string[]);
}
