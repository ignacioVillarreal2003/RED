import { Component, computed, signal } from '@angular/core';

export const PIECES = ['Cable de PC1', 'S1', 'Enlace entre S1 y S2', 'S2', 'R1', 'Salida a Internet'];
/** Piezas que atraviesa cada prueba. */
export const TESTS: { t: string; p: number[] }[] = [
  { t: 'PC1 → PC2, los dos en S1', p: [0, 1] }, { t: 'PC2 → PC4, los dos en S1', p: [1] }, { t: 'PC1 → PC3, que está en S2', p: [0, 1, 2, 3] },
  { t: 'PC1 → R1', p: [0, 1, 2, 3, 4] }, { t: 'PC3 → R1', p: [3, 4] }, { t: 'PC3 → Internet', p: [3, 4, 5] },
];
/** Sospechosos que quedan después de las pruebas hechas, con una sola falla. */
export const suspects = (f: number, done: number[]) => PIECES.map((_, i) => i).filter(i => done.every(t => TESTS[t].p.includes(f) === TESTS[t].p.includes(i)));
/** Encerrar una falla con pings entre equipos distintos. */
@Component({
  selector: 'lab-gap',
  template: `<div class="lab two"><div><h4>Pruebas</h4><ul class="t">@for (x of TESTS; track x.t; let i = $index) { <li><button class="btn" type="button" [disabled]="has(i) || !!won()" (click)="d.set([...d(), i])">{{ x.t }}</button><strong [class]="has(i) ? (ok(i) ? 'ok' : 'bad') : ''">{{ has(i) ? (ok(i) ? 'Responde' : 'Falla') : '' }}</strong></li> }</ul></div>
    <div><h4>Sospechosos</h4><ul class="s">@for (p of PIECES; track p; let i = $index) { <li [class.out]="!left().includes(i)" [class.hit]="!!won() && left().includes(i)">{{ p }}</li> }</ul></div></div>
    <p class="say" aria-live="polite">{{ msg() }}</p><button class="btn" [class.pri]="won()" type="button" (click)="next()">Otra falla</button>`,
  styles: `h4{margin:0 0 .6rem!important}ul{list-style:none;padding:0!important;margin:0!important;display:grid;gap:.4rem}li{margin:0!important;padding:0!important}.t li{display:grid;grid-template-columns:1fr 5.5rem;gap:.7rem;align-items:center}.t .btn{text-align:left}.ok{color:var(--ok)}.bad{color:var(--bad)}.s li{padding:.6rem .9rem!important;border:2px solid var(--line);border-radius:10px;background:var(--bg)}.s .out{opacity:.55;text-decoration:line-through}.s .hit{border-color:var(--bad);font-weight:650}.say{min-height:4.6rem;margin-top:1rem!important}`,
})
export class GapLab {
  protected readonly PIECES = PIECES; protected readonly TESTS = TESTS;
  protected readonly f = signal(2); protected readonly d = signal<number[]>([]);
  protected readonly left = computed(() => suspects(this.f(), this.d()));
  protected readonly won = computed(() => this.left().length === 1);
  protected has(i: number) { return this.d().includes(i); }
  protected ok(i: number) { return !TESTS[i].p.includes(this.f()); }
  protected readonly msg = computed(() => {
    const n = this.d().length, l = this.left().length;
    if (!n) return 'PC1 no llega a Internet. Hay una sola falla. Elige una prueba.';
    if (l === 1) return `Encontrada con ${n} ${n === 1 ? 'prueba' : 'pruebas'}: ${PIECES[this.left()[0]]}. Con dos o tres bien elegidas suele alcanzar.`;
    const t = this.d()[n - 1]; return this.ok(t) ? `Respondió: todo lo que atravesó ese ping funciona. Quedan ${l}.` : `Falló: el problema está en algo que ese ping atraviesa. Quedan ${l}.`;
  });
  protected next() { this.f.update(f => (f + 1 + Math.floor(Math.random() * 5)) % 6); this.d.set([]); }
}
