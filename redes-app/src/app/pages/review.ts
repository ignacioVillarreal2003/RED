import { Component, computed, effect, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ExerciseSet, Item, LEVELS, shuffle } from '../core/exercise';
import { MODULES, courseOf, place } from '../data/curriculum';
import { tag } from '../data/practice';
import { EXERCISES } from '../exercises';
import { CardsLab } from '../labs/cards-lab';
import { Figure } from '../ui/bits';
import { Exercise } from '../ui/exercise';
import { LessonFrame } from '../ui/lesson';
import { Rich } from '../ui/rich';

interface Q { item: Item; from: number }
const SIZE = 10, OLD = 3;
const graded = (s: ExerciseSet) => LEVELS.flatMap(l => s[l.id]).filter(x => x.k !== 'abierta');

/** Repaso de un módulo: datos clave, confusiones, tarjetas y una prueba que mezcla preguntas de módulos anteriores. */
@Component({
  selector: 'page-review',
  imports: [RouterLink, LessonFrame, Exercise, Figure, CardsLab, Rich],
  template: `<app-lesson [slug]="'repaso-' + tag(n())">
    <p class="big">Releer da la sensación de saber. Lo que fija una idea es intentar recordarla antes de mirarla. Esta página está hecha para eso.</p>
    <h2 id="datos">Datos para tener a mano</h2>
    <div class="tw"><table><tbody>@for (c of set().claves; track c[0]) { <tr><th><app-rich [t]="c[0]" /></th><td><app-rich [t]="c[1]" /></td></tr> }</tbody></table></div>
    <h2 id="confusiones">Confusiones frecuentes</h2>
    <div class="tw"><table><thead><tr><th>Se suele creer</th><th>Lo que ocurre</th></tr></thead><tbody>@for (c of set().errores; track c[0]) { <tr><th><app-rich [t]="c[0]" /></th><td><app-rich [t]="c[1]" /></td></tr> }</tbody></table></div>
    <h2 id="tarjetas">Tarjetas de vocabulario</h2>
    <p>Di la definición en voz alta antes de verla. Las que no recuerdes vuelven al final del mazo.</p>
    <app-figure title="Términos del módulo"><lab-cards [mod]="n()" /></app-figure>
    <h2 id="prueba">Prueba corta</h2>
    <p>Son {{ SIZE }} preguntas, con un solo intento cada una.@if (past().length) { {{ ' ' }}{{ OLD }} vienen de módulos anteriores, porque lo que no se vuelve a usar se olvida. }</p>
    @if (failed()) { <p class="bad">No se pudieron cargar las preguntas. Revisa la conexión y vuelve a intentarlo.</p> }
    @for (q of test(); track q; let i = $index) { <app-exercise class="wide" [item]="q.item" [n]="q.from === n() ? i + 1 : (i + 1) + ' · ' + label(q.from)" [once]="true" (result)="answer(i, $event)" /> }
    @if (test().length) { <div class="res" aria-live="polite">
      @if (count() < test().length) { <p>Respondiste {{ count() }} de {{ test().length }}.</p> }
      @else { <p class="sc num">{{ hits() }} de {{ test().length }}</p><p>{{ verdict() }}</p>
        @if (weak().length) { <p>Conviene repasar: @for (m of weak(); track m.n) { <a [routerLink]="'/' + m.lessons[0].slug">{{ m.title }}</a>{{ $last ? '.' : ', ' }}}</p> } }
      <button class="btn" type="button" (click)="build()">Otra prueba</button></div> }
  </app-lesson>`,
  styles: `.res{border-top:1px solid var(--line);padding-top:1.2rem}.res p{margin:0 0 .8rem}.sc{font-size:2rem;color:var(--acc)}`,
})
export class ReviewPage {
  readonly n = input.required<number>();
  readonly set = input.required<ExerciseSet>();
  protected readonly SIZE = SIZE;
  protected readonly OLD = OLD;
  protected readonly tag = tag;
  protected readonly module = computed(() => MODULES.find(m => m.n === this.n())!);
  /** Los módulos que se estudian antes que este, también los de cursos anteriores. */
  protected readonly past = computed(() => MODULES.slice(0, MODULES.indexOf(this.module())).map(m => m.n));
  protected readonly test = signal<Q[]>([]);
  protected readonly res = signal<Record<number, boolean>>({});
  protected readonly failed = signal(false);
  protected readonly count = computed(() => Object.keys(this.res()).length);
  protected readonly hits = computed(() => Object.values(this.res()).filter(Boolean).length);
  protected readonly weak = computed(() => { const bad = new Set(this.test().filter((_, i) => this.res()[i] === false).map(q => q.from)); return MODULES.filter(m => bad.has(m.n)); });
  protected readonly verdict = computed(() => {
    const p = this.hits() / this.test().length;
    return p >= .9 ? 'Dominas el módulo. Vuelve en unos días para confirmar que sigue ahí.' : p >= .7 ? 'Buena base. Mira las explicaciones de las que fallaste y haz otra prueba.' : 'Todavía falta. Repasa los temas y los casos resueltos antes de intentarlo de nuevo.';
  });

  constructor() { effect(() => { this.set(); this.build(); }); }
  protected label(m: number) { const c = courseOf(m); return (c === courseOf(this.n()) ? 'Módulo ' : `Curso ${c.n}, módulo `) + place(m); }
  protected answer(i: number, ok: boolean) { this.res.update(r => ({ ...r, [i]: ok })); }
  protected async build() {
    const n = this.n(), own = shuffle(graded(this.set())).map(item => ({ item, from: n }));
    try {
      const past = await Promise.all(shuffle(this.past()).slice(0, OLD).map(async m => shuffle(graded(await EXERCISES[m]())).slice(0, OLD).map(item => ({ item, from: m }))));
      // Primero una de cada módulo anterior; en el módulo 2 las tres son del 1.
      const old = [0, 1, 2].flatMap(k => past.flatMap(p => p.slice(k, k + 1))).slice(0, OLD);
      this.res.set({});
      this.test.set([...own.slice(0, SIZE - old.length), ...old]);
      this.failed.set(false);
    } catch { this.failed.set(true); }
  }
}
