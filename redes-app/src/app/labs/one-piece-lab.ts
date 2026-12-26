import { Component, computed, signal } from '@angular/core';

export const CHAIN = [
  { n: 'La computadora', s: 'Conectar otra portátil' }, { n: 'Cable del escritorio', s: 'Poner uno probado' }, { n: 'Boca y cable de pared', s: 'Usar otra boca' }, { n: 'Cable del armario', s: 'Poner uno probado' }, { n: 'Puerto del switch', s: 'Pasar a otro puerto' },
];
/** Qué se sabe después de cada intento. `on`: piezas reemplazadas en este momento. */
export function learn(bad: number, tries: number[][]): number[] {
  return CHAIN.map((_, i) => i).filter(i => tries.every(t => t.includes(bad) === t.includes(i)));
}
/** Encontrar la pieza dañada cambiando de a una. */
@Component({
  selector: 'lab-one-piece',
  template: `<div class="lab"><ol>@for (c of CHAIN; track c.n; let i = $index) { <li [class.on]="on().includes(i)" [class.out]="!left().includes(i)"><b>{{ c.n }}</b><button class="btn" type="button" [attr.aria-pressed]="on().includes(i)" (click)="flip(i)">{{ on().includes(i) ? 'Reemplazada' : c.s }}</button></li> }</ol>
    <p class="l"><i [class.up]="lit()"></i><b>{{ lit() ? 'Hay enlace' : 'Sin enlace' }}</b><span class="num">Intentos: {{ tries().length }}</span></p>
    <p class="say" aria-live="polite">{{ msg() }}</p><button class="btn" [class.pri]="left().length === 1" type="button" (click)="next()">Otra falla</button></div>`,
  styles: `ol{list-style:none;padding:0!important;margin:0!important;display:grid;gap:.45rem}li{margin:0!important;padding:.55rem .9rem!important;display:grid;grid-template-columns:1fr 15rem;gap:.8rem;align-items:center;border:2px solid var(--line);border-radius:10px;background:var(--bg)}li.on{border-color:var(--acc)}li.out b{opacity:.6;text-decoration:line-through}.l{display:flex;align-items:center;gap:.6rem;margin:1rem 0 .4rem!important}.l .num{margin-left:auto;color:var(--ink-2);font-size:.93rem}i{width:18px;height:18px;border-radius:50%;background:var(--line)}i.up{background:var(--ok)}.say{min-height:6rem}@media(max-width:600px){li{grid-template-columns:1fr}}`,
})
export class OnePieceLab {
  protected readonly CHAIN = CHAIN;
  protected readonly bad = signal(3); protected readonly on = signal<number[]>([]); protected readonly tries = signal<number[][]>([]);
  protected readonly lit = computed(() => this.on().includes(this.bad()));
  protected readonly left = computed(() => learn(this.bad(), this.tries()));
  protected flip(i: number) { this.on.update(o => (o.includes(i) ? o.filter(x => x !== i) : [...o, i])); if (this.on().length) this.tries.update(t => [...t, this.on()]); }
  protected readonly msg = computed(() => {
    const o = this.on().length, l = this.left();
    if (!this.tries().length) return 'Un puesto no tiene enlace. Cambia piezas por otras que sabes que funcionan. Hay una sola dañada.';
    if (l.length === 1) return `Era esta: ${CHAIN[l[0]].n.toLowerCase()}. Devuelve las otras piezas a su lugar y marca la dañada, para que nadie la vuelva a usar.`;
    if (this.lit()) return o > 1 ? `Funciona, y no sabes por qué: cambiaste ${o} piezas a la vez. Devuelve una y mira si la luz se apaga.` : 'Funciona.';
    return o ? 'Sigue sin enlace. Lo que cambiaste no era el problema. Devuélvelo antes de seguir.' : 'Volviste al estado inicial.';
  });
  protected next() { this.bad.update(b => (b + 1 + Math.floor(Math.random() * 4)) % 5); this.on.set([]); this.tries.set([]); }
}
