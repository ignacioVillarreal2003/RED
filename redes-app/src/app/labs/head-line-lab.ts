import { Component, computed, signal } from '@angular/core';

/** Destino de cada trama, en el orden en que entraron por el mismo puerto. */
export const Q = ['A', 'B', 'C', 'B', 'C'];
/** Momento en que empieza a salir cada trama. `busy`: turnos que la salida A sigue ocupada. */
export function leave(shared: boolean, busy: number): number[] {
  const free: Record<string, number> = { A: busy, B: 0, C: 0 }; let last = -1;
  return Q.map(o => { const t = shared ? free[o] : Math.max(free[o], last + 1); free[o] = t + 1; last = t; return t; });
}
const N = 12;
/** Una cola por puerto de entrada frente a una memoria compartida. */
@Component({
  selector: 'lab-head-line',
  template: `<div class="lab"><p class="q"><b>Esperan en el puerto de entrada, en este orden:</b> @for (o of Q; track $index) { <span [class]="'t ' + o">{{ $index + 1 }}→{{ o }}</span> }</p>
    <label class="field"><span>La salida A sigue ocupada durante <output>{{ b() }} turnos</output></span><input type="range" min="0" max="6" [value]="b()" (input)="b.set(+$any($event.target).value)"></label>
    @for (r of rows(); track r.n) { <h4>{{ r.n }} <span class="num">termina en el turno {{ r.end }}</span></h4><div class="g" role="img" [attr.aria-label]="r.alt">@for (l of r.l; track l.o) { <div class="ln"><b>{{ l.o }}</b>@for (c of l.c; track $index) { <i [class]="c === 'x' ? 'x' : c ? 't ' + l.o : ''">{{ c === 'x' ? '' : c }}</i> }</div> }</div> }
    <p class="say" aria-live="polite">{{ msg() }}</p></div>`,
  styles: `.q{display:flex;flex-wrap:wrap;gap:.4rem;align-items:center;margin-bottom:.8rem!important}.t{display:inline-block;padding:.1rem .5rem;border-radius:6px;font:600 .95rem var(--mono);color:var(--bg);background:var(--p2);line-height:1.5}.t.B{background:var(--p1)}.t.C{background:var(--p3)}h4{margin:1.1rem 0 .4rem!important;display:flex;justify-content:space-between;gap:1rem;font-size:1rem;flex-wrap:wrap}h4 .num{font-weight:500;font-size:.93rem;color:var(--ink-2)}.g{display:grid;gap:4px}.ln{display:grid;grid-template-columns:1.6rem repeat(12,minmax(0,1fr));gap:3px;align-items:center}.ln i{height:28px;border-radius:5px;background:var(--bg);border:1px solid var(--line);display:grid;place-items:center;font-style:normal;padding:0}.ln i.x{background:repeating-linear-gradient(45deg,var(--line) 0 4px,transparent 4px 8px)}.ln i.t{border-color:transparent;background:var(--p2)}.ln i.B{background:var(--p1)}.ln i.C{background:var(--p3)}.say{min-height:6rem}`,
})
export class HeadLineLab {
  protected readonly Q = Q; protected readonly b = signal(4);
  protected readonly rows = computed(() => [false, true].map(s => {
    const t = leave(s, this.b()), l = ['A', 'B', 'C'].map(o => ({ o, c: Array.from({ length: N }, (_, k) => { const i = Q.findIndex((x, j) => x === o && t[j] === k); return i >= 0 ? String(i + 1) : o === 'A' && k < this.b() ? 'x' : ''; }) }));
    return { n: s ? 'Memoria compartida' : 'Una cola por puerto', end: Math.max(...t) + 1, l, alt: t.map((x, i) => `trama ${i + 1} hacia ${Q[i]}, turno ${x + 1}`).join('; ') };
  }));
  protected readonly msg = computed(() => this.b() ? `Las tramas 2 a 5 van a salidas libres. Con una cola por puerto, esperan ${this.b()} turnos detrás de la primera. Con memoria compartida salen enseguida, y solo espera la que va a A.` : 'Sin ocupación, la cola deja salir una trama por turno. La memoria compartida ya gana: atiende varias salidas a la vez.');
}
