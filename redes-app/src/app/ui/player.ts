import { Component, DestroyRef, effect, inject, input, model, signal } from '@angular/core';

/** Controles de avance para cualquier proceso paso a paso. */
@Component({
  selector: 'app-player',
  template: `<div class="row" role="group" aria-label="Controles de la secuencia">
    <button class="btn" type="button" (click)="go(-1)" [disabled]="at() === 0">Anterior</button>
    <button class="btn pri" type="button" (click)="go(1)" [disabled]="at() >= total() - 1">Siguiente</button>
    <button class="btn" type="button" (click)="play()">{{ playing() ? 'Pausar' : at() >= total() - 1 ? 'Repetir' : 'Reproducir' }}</button>
    <span class="num">{{ at() + 1 }} / {{ total() }}</span></div>`,
  styles: `span{color:var(--ink-2);font-size:.95rem}`,
})
export class Player {
  readonly total = input.required<number>();
  readonly delay = input(2600);
  readonly at = model.required<number>();
  protected readonly playing = signal(false);
  constructor() {
    let id: ReturnType<typeof setTimeout> | undefined;
    effect(() => {
      clearTimeout(id);
      if (!this.playing()) return;
      if (this.at() >= this.total() - 1) { this.playing.set(false); return; }
      id = setTimeout(() => this.at.set(this.at() + 1), this.delay());
    });
    inject(DestroyRef).onDestroy(() => clearTimeout(id));
  }
  protected go(d: number) { this.playing.set(false); this.at.set(this.at() + d); }
  protected play() {
    if (!this.playing() && this.at() >= this.total() - 1) this.at.set(0);
    this.playing.set(!this.playing());
  }
}
