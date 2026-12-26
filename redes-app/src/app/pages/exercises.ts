import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { ViewportScroller } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DRILLS } from '../core/drills';
import { ExerciseSet, LEVELS, Level, doneKey, itemId } from '../core/exercise';
import { tag } from '../data/practice';
import { store } from '../core/store';
import { DrillLab } from '../labs/drill-lab';
import { Figure } from '../ui/bits';
import { Exercise } from '../ui/exercise';
import { LessonFrame } from '../ui/lesson';

/** Página de ejercicios de un módulo. `n` y `set` llegan desde la ruta. */
@Component({
  selector: 'page-exercises',
  imports: [RouterLink, LessonFrame, Exercise, Figure, DrillLab],
  template: `<app-lesson [slug]="'ejercicios-' + tag(n())">
    <p class="big">{{ set().intro }}</p>
    <div class="pg"><p><strong>{{ total() }} de {{ size() }}</strong> resueltos</p><div class="bar" role="progressbar" aria-label="Ejercicios resueltos" aria-valuemin="0" [attr.aria-valuemax]="size()" [attr.aria-valuenow]="total()"><i [style.width.%]="(100 * total()) / size()"></i></div>
      <p class="s">El avance se guarda en este navegador. @if (total()) { <button type="button" (click)="reset()">Borrar el avance</button> }</p></div>
    @for (l of LEVELS; track l.id) {
      <h2 [id]="l.id">{{ l.name }}</h2>
      <p>{{ l.text }}</p>
      @for (x of set()[l.id]; track x; let i = $index) { <app-exercise class="wide" [item]="x" [n]="i + 1" [solved]="!!done()[key(l.id, i)]" (result)="mark(l.id, i, $event)" /> }
    }
    @if (drills(); as d) {
      <h2 id="sin-limite">Práctica sin límite</h2>
      <p>Estos ejercicios se generan al azar. Sirven para ganar velocidad: repite hasta que cinco seguidos te salgan bien.</p>
      <app-figure title="Genera tu ejercicio" hint="Elige un tipo, responde y pide otro."><lab-drill [kinds]="d" /></app-figure>
    }
    <h2 id="seguir">Para seguir</h2>
    <p>Cuando termines, comprueba qué quedó con el <a [routerLink]="'/repaso-' + tag(n())">repaso del módulo</a>: datos clave, errores frecuentes, tarjetas y una prueba corta.</p>
  </app-lesson>`,
  styles: `.pg{margin:0 0 1rem}.pg p{margin:0}.bar{height:10px;border-radius:5px;background:var(--soft);overflow:hidden;margin:.5rem 0}.bar i{display:block;height:100%;background:var(--acc);transition:width .3s}.s{color:var(--ink-2);font-size:.95rem}.s button{border:0;background:none;padding:0;color:var(--acc);text-decoration:underline;text-underline-offset:.18em}`,
})
export class ExercisesPage {
  readonly n = input.required<number>();
  readonly set = input.required<ExerciseSet>();
  protected readonly LEVELS = LEVELS;
  protected readonly key = itemId;
  protected readonly tag = tag;
  protected readonly drills = computed(() => DRILLS[this.n()]);
  protected readonly done = linkedSignal(() => store.get<Record<string, boolean>>(doneKey(this.n()), {}));
  protected readonly size = computed(() => LEVELS.reduce((s, l) => s + this.set()[l.id].length, 0));
  protected readonly total = computed(() => LEVELS.reduce((s, l) => s + this.set()[l.id].filter((_, i) => this.done()[itemId(l.id, i)]).length, 0));
  private readonly scroller = inject(ViewportScroller);
  protected mark(l: Level, i: number, ok: boolean) {
    if (!ok) return;
    this.done.update(d => ({ ...d, [itemId(l, i)]: true }));
    store.set(doneKey(this.n()), this.done());
  }
  protected reset() { this.done.set({}); store.set(doneKey(this.n()), {}); this.scroller.scrollToPosition([0, 0]); }
}
