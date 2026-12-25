import { Component, computed, input, signal } from '@angular/core';
import { store } from '../core/store';

export interface Step { title: string; intro: string; items: string[]; result: string }
/** Guía de práctica con avance guardado en el navegador. */
@Component({
  selector: 'lab-checklist',
  template: `<p class="pg" aria-live="polite"><span class="num">{{ count() }}</span> de {{ total() }} acciones completadas <button class="btn" type="button" [disabled]="!count()" (click)="clear()">Reiniciar</button></p>
    <ol>@for (s of steps(); track s.title; let i = $index) { <li><h3 [id]="'paso-' + (i + 1)">{{ s.title }}</h3><p>{{ s.intro }}</p>
      @for (t of s.items; track t; let j = $index) { <label class="check"><input type="checkbox" [checked]="done().includes(i + '.' + j)" (change)="flip(i + '.' + j)"><span [innerHTML]="t"></span></label> }<p class="rs"><b>Resultado esperado.</b> {{ s.result }}</p></li> }</ol>`,
  styles: `:host{display:block}.pg{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem;color:var(--ink-2)}.pg .num{color:var(--acc);font-size:1.4rem}.pg button{margin-left:auto}ol{list-style:none;padding:0!important;counter-reset:s}li{counter-increment:s;position:relative;padding:0 0 1.8rem 3.2rem!important;margin:0!important;border-left:2px solid var(--line);margin-left:1rem!important}li:last-child{border-color:transparent}li::before{content:counter(s);position:absolute;left:-1.05rem;top:0;width:2rem;height:2rem;border-radius:50%;background:var(--acc);color:var(--bg);display:grid;place-items:center;font-weight:700}h3{margin:0 0 .4rem!important;padding-top:.15rem}.check{align-items:flex-start;padding:.3rem 0}.check input{margin-top:.28rem}.rs{margin:.8rem 0 0;color:var(--ink-2)}@media(max-width:680px){li{padding-left:1.8rem!important}}`,
})
export class ChecklistLab {
  readonly steps = input.required<Step[]>();
  private readonly key = 'redes.practica';
  protected readonly done = signal<string[]>(store.get(this.key, []));
  protected readonly count = computed(() => this.done().length);
  protected readonly total = computed(() => this.steps().reduce((a, s) => a + s.items.length, 0));
  protected flip(k: string) { this.done.update(d => (d.includes(k) ? d.filter(x => x !== k) : [...d, k])); store.set(this.key, this.done()); }
  protected clear() { this.done.set([]); store.set(this.key, []); }
}
