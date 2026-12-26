import { Component, computed, signal } from '@angular/core';

const N = 5, T = 24, LEN = 3;
export type Slot = '' | 'ok' | 'bad' | 'tk';
/** Azar repetible: el mismo escenario da siempre el mismo dibujo. */
const rng = (s: number) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; };
/** Cada equipo activo tiene siempre una trama lista. Una trama ocupa 3 turnos; un choque, 1. */
export function contend(on: boolean[], seed: number): Slot[][] {
  const r = rng(seed), g: Slot[][] = on.map(() => Array(T).fill('')), w = on.map(() => Math.floor(r() * 4)), c = on.map(() => 0);
  for (let t = 0; t < T;) {
    const go = on.map((x, i) => (x && w[i] <= 0 ? i : -1)).filter(i => i >= 0);
    if (!go.length) { on.forEach((x, i) => x && w[i]--); t++; continue; }
    if (go.length > 1) { for (const i of go) { g[i][t] = 'bad'; c[i]++; w[i] = Math.floor(r() * 2 ** Math.min(c[i] + 1, 5)); } t++; continue; }
    const i = go[0]; for (let k = 0; k < LEN && t < T; k++, t++) g[i][t] = 'ok'; c[i] = 0; w[i] = 1 + Math.floor(r() * 4);
  }
  return g;
}
/** El token visita a todos en orden. Pasarlo cuesta un turno, lo use o no quien lo recibe. */
export function token(on: boolean[]): Slot[][] {
  const g: Slot[][] = on.map(() => Array(T).fill(''));
  for (let t = 0, i = 0; t < T; i = (i + 1) % N) { g[i][t++] = 'tk'; if (on[i]) for (let k = 0; k < LEN && t < T; k++, t++) g[i][t] = 'ok'; }
  return g;
}
/** Acceso por contención frente a acceso por turnos, con la misma cantidad de equipos activos. */
@Component({
  selector: 'lab-share',
  template: `<div class="lab"><p class="h">¿Quién tiene algo para enviar?</p><div class="row" role="group" aria-label="Equipos activos">@for (x of on(); track $index; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="x" (click)="flip(i)">{{ L[i] }}</button> }<button class="btn" type="button" (click)="seed.set(seed() + 1)">Otra tirada</button></div>
    @for (m of ms(); track m.n) { <h4>{{ m.n }} <span class="num">{{ m.use }} % útil</span></h4>
      <svg viewBox="0 0 640 132" role="img" [attr.aria-label]="m.n + ': ' + m.use + ' por ciento del tiempo con datos'">@for (r of m.g; track $index; let i = $index) { <text x="10" [attr.y]="i * 26 + 18">{{ L[i] }}</text>@for (s of r; track $index; let t = $index) { <rect [class]="s || 'e'" [attr.x]="34 + t * 25.200" [attr.y]="i * 26 + 2" width="23" height="22" rx="4" /> } }</svg> }
    <p class="k"><i class="ok"></i>Datos <i class="bad"></i>Choque <i class="tk"></i>Pasa el token</p><p class="say" aria-live="polite">{{ msg() }}</p></div>`,
  styles: `.h{font-weight:600;margin-bottom:.5rem!important}h4{margin:1.2rem 0 .4rem!important;display:flex;justify-content:space-between;font-size:1rem}svg{display:block;width:100%;height:auto}svg text{font:600 15px var(--mono)}.e{fill:var(--bg)}rect.ok,i.ok{fill:var(--p1);background:var(--p1)}rect.bad,i.bad{fill:var(--bad);background:var(--bad)}rect.tk,i.tk{fill:var(--p2);background:var(--p2)}.k{font-size:.93rem;color:var(--ink-2);margin-top:.8rem!important}.k i{display:inline-block;width:12px;height:12px;border-radius:3px;margin:0 .4rem 0 1rem}.k i:first-child{margin-left:0}@media(max-width:680px){svg text{font-size:27px}}`,
})
export class ShareLab {
  protected readonly L = 'ABCDE';
  protected readonly on = signal([true, false, false, false, false]);
  protected readonly seed = signal(7);
  protected flip(i: number) { this.on.update(o => o.map((x, k) => (k === i ? !x : x))); }
  protected readonly ms = computed(() => [{ n: 'Contención', g: contend(this.on(), this.seed()) }, { n: 'Turnos con token', g: token(this.on()) }].map(m => ({ ...m, use: Math.round((100 * m.g.flat().filter(s => s === 'ok').length) / T) })));
  protected readonly msg = computed(() => {
    const n = this.on().filter(Boolean).length;
    if (!n) return 'Nadie envía. En la contención, el medio queda en silencio. En la otra, el token sigue dando vueltas, por si acaso.';
    if (n === 1) return 'Con un solo equipo, la contención gana: envía casi sin esperar. En la otra, el token debe visitar a cuatro equipos que no lo necesitan.';
    return n < 4 ? 'Empiezan los choques. El token no choca nunca, y su espera es siempre la misma.' : 'Con casi todos activos, los choques y las esperas comen buena parte del tiempo. El token se aprovecha en cada parada y nadie queda relegado.';
  });
}
