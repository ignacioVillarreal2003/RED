import { Component, computed, signal } from '@angular/core';

export interface End { n: string; auto: boolean; max: number; half?: boolean }
export const ENDS: End[] = [
  { n: 'Automático, hasta 1000 Mbps', auto: true, max: 1000 }, { n: 'Automático, hasta 100 Mbps', auto: true, max: 100 },
  { n: 'Fijo en 100, dúplex completo', auto: false, max: 100 }, { n: 'Fijo en 100, semidúplex', auto: false, max: 100, half: true }, { n: 'Fijo en 10, semidúplex', auto: false, max: 10, half: true },
];
export type Res = { st: 'bien' | 'lento' | 'discrepancia' | 'sin enlace'; sp: number; half: [boolean, boolean] };
/** Con qué velocidad y dúplex queda un enlace de cobre. Un extremo automático que no recibe anuncios detecta la velocidad y elige semidúplex. */
export function nego(a: End, b: End): Res {
  if (a.auto && b.auto) return { st: 'bien', sp: Math.min(a.max, b.max), half: [false, false] };
  if (!a.auto && !b.auto && a.max !== b.max) return { st: 'sin enlace', sp: 0, half: [!!a.half, !!b.half] };
  const half: [boolean, boolean] = [a.auto || !!a.half, b.auto || !!b.half];
  return { st: half[0] !== half[1] ? 'discrepancia' : half[0] ? 'lento' : 'bien', sp: a.auto ? b.max : a.max, half };
}
/** Qué acuerdan los dos extremos de un cable. */
@Component({
  selector: 'lab-nego',
  template: `<div class="lab"><div class="two">@for (s of [0, 1]; track s) { <label class="field"><span>{{ s ? 'Computadora' : 'Puerto del switch' }}</span><select (change)="set(s, +$any($event.target).value)">@for (e of ENDS; track e.n; let i = $index) { <option [value]="i" [selected]="k()[s] === i">{{ e.n }}</option> }</select></label> }</div>
    <div class="w"><div><small>Switch</small><b>{{ r().sp ? dx(0) : 'Sin luz' }}</b></div><p [class]="'st ' + (r().st === 'bien' ? 'ok' : r().st === 'lento' ? 'mid' : 'bad')"><b class="num">{{ r().sp ? r().sp + ' Mbps' : 'Sin enlace' }}</b></p><div><small>Computadora</small><b>{{ r().sp ? dx(1) : 'Sin luz' }}</b></div></div>
    <p class="say" aria-live="polite">{{ msg() }}</p></div>`,
  styles: `.w{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:.7rem;margin-top:1.3rem}.w div{border:1px solid var(--line);background:var(--bg);border-radius:10px;padding:.7rem 1rem;display:grid;min-width:9.5rem}.w small{font-size:.9rem;color:var(--ink-2)}.st{text-align:center;border-bottom:5px solid var(--ok);padding-bottom:.3rem!important}.st.mid{border-color:var(--p2)}.st.bad{border-color:var(--bad);border-bottom-style:dashed}.say{min-height:8rem}@media(max-width:680px){.w{grid-template-columns:1fr}.st{border-bottom-width:5px}}`,
})
export class NegoLab {
  protected readonly ENDS = ENDS; protected readonly k = signal<[number, number]>([0, 1]);
  protected set(s: number, v: number) { this.k.update(([a, b]) => (s ? [a, v] : [v, b])); }
  private readonly e = computed(() => this.k().map(i => ENDS[i]));
  protected readonly r = computed(() => nego(this.e()[0], this.e()[1]));
  protected dx(i: 0 | 1) { return this.r().half[i] ? 'Semidúplex' : 'Dúplex completo'; }
  protected readonly msg = computed(() => {
    const r = this.r(), [a, b] = this.e();
    if (r.st === 'sin enlace') return 'Dos velocidades fijas y distintas. Ninguno se adapta, y la luz no enciende. Al menos se nota enseguida.';
    if (r.st === 'discrepancia') return `${a.auto || b.auto ? 'El extremo fijo no participa de la negociación. El automático reconoce la velocidad por la señal, pero nadie le dice el dúplex, y la norma lo obliga a elegir semidúplex.' : 'Cada extremo quedó fijo en un modo distinto.'} La luz enciende, el ping responde y las descargas se arrastran.`;
    if (r.st === 'lento') return `Coinciden, así que no hay errores. Pero trabajan por turnos y a ${r.sp} Mbps. ${a.auto || b.auto ? 'Funcionó por casualidad: semidúplex es lo que el automático elige cuando no sabe.' : ''}`;
    if (a.auto) return `Los dos se anunciaron y eligieron lo mejor que tienen en común: ${r.sp} Mbps y dúplex completo.${a.max !== b.max ? ' El más lento pone el límite.' : ''}`;
    return 'Los dos fijos con los mismos valores. Funciona, y habrá que acordarse de los dos cuando se cambie uno.';
  });
}
