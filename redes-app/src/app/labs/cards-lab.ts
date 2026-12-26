import { Component, computed, input, linkedSignal, signal } from '@angular/core';
import { shuffle } from '../core/exercise';
import { TERMS, TermRef } from '../data/terms';

/** Tarjetas de repaso con los términos del glosario de un módulo. Las que no se recuerdan vuelven al final del mazo. */
@Component({
  selector: 'lab-cards',
  template: `<div class="lab">
    @if (deck()[0]; as c) {
      <div class="card"><p class="w">¿Qué significa?</p><p class="t">{{ c.term }}</p>@if (c.alt) { <p class="w">{{ c.alt }}</p> }
        <div aria-live="polite">@if (open()) { <p class="d">{{ c.def }}</p> }</div></div>
      <div class="row">@if (open()) { <button class="btn pri" type="button" (click)="answer(true)">Lo sabía</button><button class="btn" type="button" (click)="answer(false)">Repetir después</button> } @else { <button class="btn pri" type="button" (click)="open.set(true)">Ver la definición</button> }
        <span class="num">Quedan {{ deck().length }} de {{ all().length }}</span></div>
    } @else { <div class="card"><p class="t">Mazo terminado</p><p class="d">Repasaste los {{ all().length }} términos del módulo.</p></div><button class="btn pri" type="button" (click)="deck.set(mix())">Empezar de nuevo</button> }</div>`,
  styles: `.card{background:var(--bg);border-radius:12px;padding:1.4rem;min-height:12.5rem;margin-bottom:1rem}.w{color:var(--ink-2);font-size:.95rem}.t{font-size:1.5rem;font-weight:700;line-height:1.25;color:var(--acc);margin:.2rem 0!important}.d{margin-top:.8rem!important}`,
})
export class CardsLab {
  readonly mod = input.required<number>();
  protected readonly all = computed(() => TERMS.filter(g => g.page.module.n === this.mod()));
  protected readonly deck = linkedSignal<TermRef[]>(() => shuffle(this.all()));
  protected readonly open = signal(false);
  protected mix() { return shuffle(this.all()); }
  protected answer(known: boolean) { this.open.set(false); this.deck.update(([c, ...rest]) => (known ? rest : [...rest, c])); }
}
