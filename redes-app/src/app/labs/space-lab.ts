import { Component, computed, signal } from '@angular/core';

const Q = [{ n: 'Personas del mundo', v: 8.2e9, u: 'persona' }, { n: 'Dispositivos por persona: 10', v: 8.2e10, u: 'dispositivo' }, { n: 'Granos de arena', v: 7.5e18, u: 'grano de arena' }, { n: 'Milímetros cuadrados de la Tierra', v: 5.1e20, u: 'milímetro cuadrado' }];
const NAMES: [number, string, string][] = [[1e36, 'sextillón', 'sextillones'], [1e30, 'quintillón', 'quintillones'], [1e24, 'cuatrillón', 'cuatrillones'], [1e18, 'trillón', 'trillones'], [1e12, 'billón', 'billones'], [1e6, 'millón', 'millones']];
function say(x: number) {
  if (x < 1) return '';
  for (const [v, a, b] of NAMES) if (x >= v) { const q = x / v; return q >= 1000 ? `${Math.round(q / 1000)} mil ${b}` : `${q < 10 ? String(Math.round(q * 10) / 10).replace('.', ',') : Math.round(q)} ${Math.round(q * 10) === 10 ? a : b}`; }
  return String(Math.round(x));
}
/** Repartir todas las direcciones entre muchas cosas. */
@Component({
  selector: 'lab-space',
  template: `<div class="lab"><p class="q">Repartir las direcciones entre</p><div class="row" role="group" aria-label="Entre qué repartir">@for (q of Q; track q.n; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="k() === i" (click)="k.set(i)">{{ q.n }}</button> }</div>
    <div class="c"><section><h4>Con IPv4, 32 bits</h4><p class="v bad">{{ four()[0] }}</p><p>{{ four()[1] }}</p></section><section><h4>Con IPv6, 128 bits</h4><p class="v">{{ six() }}</p><p>de direcciones para cada {{ Q[k()].u }}</p></section></div></div>`,
  styles: `.q{font-weight:600;margin-bottom:.6rem!important}.c{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.8rem;margin-top:1.1rem}section{background:var(--bg);border-radius:12px;padding:1rem}h4{margin:0!important;font-size:1rem}.v{font-size:1.6rem;font-weight:650;line-height:1.3;margin:.4rem 0!important;color:var(--acc)}.v.bad{color:var(--bad)}section p{line-height:1.45}@media(max-width:680px){.c{grid-template-columns:minmax(0,1fr)}}`,
})
export class SpaceLab {
  protected readonly Q = Q;
  protected readonly k = signal(0);
  protected readonly four = computed(() => { const q = Q[this.k()], n = q.v / 2 ** 32; return [`Una cada ${n < 10 ? Math.round(n) : n < 1e6 ? Math.round(n) : say(n) + ' de'}`, q.v === 8.2e9 ? 'personas. La otra se queda sin nada.' : q.u.replace(/^(\S+)/, w => w + (/[aeiou]$/.test(w) ? 's' : 'es')).replace('cuadrado', 'cuadrados') + '.']; });
  protected readonly six = computed(() => say(2 ** 128 / Q[this.k()].v));
}
