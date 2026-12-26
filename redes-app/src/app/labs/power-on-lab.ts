import { Component, computed, signal } from '@angular/core';

type S = { led: '' | 'gb' | 'g' | 'a'; t: string; x: string };
const OFF: S = { led: '', t: 'Sin energía', x: 'Los componentes están revisados y la consola, conectada. Falta el cable de alimentación. Muchos switches no tienen botón: encienden al enchufarlos.' };
const RUN: S = { led: 'gb', t: 'Prueba en curso', x: 'El LED SYST parpadea en verde. El switch revisa su memoria, sus puertos y sus circuitos. Todavía no reenvía tramas.' };
export const CASES: { n: string; s: S[] }[] = [
  { n: 'Todo en orden', s: [OFF, RUN, { led: 'gb', t: 'Carga del sistema', x: 'Pasó la prueba. El cargador copia el sistema de la memoria flash a la RAM. En un equipo grande tarda varios minutos: no lo desenchufes.' }, { led: 'g', t: 'Listo', x: 'SYST queda en verde fijo. Los puertos ya reenvían, sin que nadie haya configurado nada. En la consola espera el símbolo Switch>.' }] },
  { n: 'Falla la prueba', s: [OFF, RUN, { led: 'a', t: 'Prueba fallida', x: 'SYST pasa a ámbar. La consola muestra qué prueba no se superó. Apágalo, repite una vez y, si vuelve a pasar, corresponde la garantía.' }] },
  { n: 'No enciende nada', s: [OFF, { led: '', t: 'Sin luces', x: 'No es una falla de la prueba: ni siquiera empezó. Prueba el tomacorriente con otro aparato, cambia el cable y revisa que la fuente esté bien insertada.' }] },
];
/** Encender un switch y leer su LED de sistema. */
@Component({
  selector: 'lab-power-on',
  template: `<div class="lab"><div class="row" role="group" aria-label="Situación">@for (c of CASES; track c.n; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="k() === i" (click)="k.set(i); n.set(0)">{{ c.n }}</button> }</div>
    <div class="b"><span class="l"><i [class]="s().led"></i>SYST</span><b>{{ s().t }}</b><span class="num">{{ n() + 1 }} de {{ CASES[k()].s.length }}</span></div>
    <p class="d" aria-live="polite">{{ s().x }}</p>
    <button class="btn" [class.pri]="!last()" type="button" (click)="n.set(last() ? 0 : n() + 1)">{{ last() ? 'Volver a empezar' : n() ? 'Esperar' : 'Enchufar' }}</button></div>`,
  styles: `.b{display:grid;grid-template-columns:auto 1fr auto;gap:1rem;align-items:center;margin:1.1rem 0;padding:1rem;border:1px solid var(--line);border-radius:12px;background:var(--bg)}.b .num{color:var(--ink-2);font-size:.9rem}.l{display:grid;justify-items:center;gap:.3rem;font:600 .8rem var(--mono)}i{width:18px;height:18px;border-radius:50%;background:var(--line)}i.g,i.gb{background:var(--ok)}i.a{background:var(--p2)}i.gb{animation:p .6s steps(1) infinite}@keyframes p{50%{opacity:.2}}.d{min-height:6.5rem;margin-bottom:.8rem!important}@media(prefers-reduced-motion:reduce){i.gb{animation:none;outline:3px dotted var(--ok);outline-offset:3px}}`,
})
export class PowerOnLab {
  protected readonly CASES = CASES; protected readonly k = signal(0); protected readonly n = signal(0);
  protected readonly s = computed(() => CASES[this.k()].s[this.n()]);
  protected readonly last = computed(() => this.n() === CASES[this.k()].s.length - 1);
}
