import { Component, input, linkedSignal, signal } from '@angular/core';
import { DRILL_NAMES, Drill, drill } from '../core/drills';
import { Item } from '../core/exercise';
import { Exercise } from '../ui/exercise';

/** Ejercicios generados al azar: siempre hay uno nuevo. */
@Component({
  selector: 'lab-drill',
  imports: [Exercise],
  template: `<div class="lab">
    @if (kinds().length > 1) { <div class="row" role="group" aria-label="Tipo de ejercicio">@for (k of kinds(); track k) { <button class="btn" type="button" [attr.aria-pressed]="k === kind()" (click)="kind.set(k)">{{ NAMES[k] }}</button> }</div> }
    <div class="card"><app-exercise [item]="item()" [n]="NAMES[kind()]" (result)="count($event)" /></div>
    <div class="row"><button class="btn pri" type="button" (click)="next()">Otro ejercicio</button><span class="num" aria-live="polite">Seguidos: {{ run() }} · Mejor racha: {{ best() }}</span></div></div>`,
  styles: `.card{background:var(--bg);border-radius:var(--r);margin:1rem 0}.card app-exercise{margin:0}`,
})
export class DrillLab {
  readonly kinds = input.required<Drill[]>();
  protected readonly NAMES = DRILL_NAMES;
  protected readonly kind = linkedSignal(() => this.kinds()[0]);
  protected readonly item = linkedSignal<Drill, Item>({ source: this.kind, computation: k => drill(k) });
  protected readonly run = signal(0);
  protected readonly best = signal(0);
  protected next() { this.item.set(drill(this.kind())); }
  protected count(ok: boolean) { this.run.set(ok ? this.run() + 1 : 0); this.best.set(Math.max(this.best(), this.run())); }
}
