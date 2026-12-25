import { Component, computed, signal } from '@angular/core';

const D = ['Ubicación del teléfono cada noche', 'Ubicación los días hábiles, de 9 a 17', 'Horarios en que se usa la pantalla', 'Compras en una farmacia', 'Búsquedas de vuelos y hoteles'];
const R: [number[], string][] = [[[0], 'Dónde vives'], [[1], 'Dónde trabajas o estudias'], [[2], 'A qué hora duermes'], [[3], 'Una posible condición de salud'], [[4], 'Que planeas viajar'], [[0, 1], 'Tu recorrido diario y cuánto tardas'], [[0, 4], 'Cuándo quedará vacía tu casa'], [[1, 2], 'Si duermes poco los días de trabajo'], [[0, 1, 2, 3], 'Un perfil de rutina y salud que interesaría a una aseguradora']];
/** Datos observados y lo que se puede deducir al combinarlos. */
@Component({
  selector: 'lab-infer',
  template: `<div class="lab two"><div><p><strong>Datos observados</strong></p>@for (d of D; track d; let i = $index) { <label class="check"><input type="checkbox" [checked]="on().has(i)" (change)="flip(i)">{{ d }}</label> }</div>
    <div aria-live="polite"><p><strong>Se puede deducir</strong></p><ul>@for (r of out(); track r.t) { <li [class.x]="r.k > 1">{{ r.t }}</li> } @empty { <li>Nada todavía.</li> }</ul><p class="n">En color, lo que solo aparece al cruzar datos.</p></div></div>`,
  styles: `ul{margin:.5rem 0 1rem!important}.x{color:var(--acc);font-weight:650}.n{font-size:.9rem;color:var(--ink-2)}`,
})
export class InferLab {
  protected readonly D = D;
  protected readonly on = signal(new Set([0]));
  protected readonly out = computed(() => R.filter(([k]) => k.every(i => this.on().has(i))).map(([k, t]) => ({ t, k: k.length })));
  protected flip(i: number) { this.on.update(s => { const n = new Set(s); if (!n.delete(i)) n.add(i); return n; }); }
}
