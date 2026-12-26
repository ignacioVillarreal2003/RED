import { Component, computed, signal } from '@angular/core';

/** o: apagada; g: verde fija; b: verde que parpadea; a: ámbar. */
type L = 'o' | 'g' | 'b' | 'a';
const LEDS = ['Energía', 'Sistema', 'Wi-Fi', 'LAN 1', 'LAN 2', 'Internet', 'WPS'];
export const SCENES: { n: string; s: L[]; x: string; y: string }[] = [
  { n: 'Todo en orden', s: ['g', 'g', 'b', 'b', 'g', 'b', 'o'], x: 'Hay tráfico por el aire, por LAN 1 y hacia Internet. En LAN 2 hay un equipo conectado que no está enviando nada.', y: 'Nada que hacer. Conviene sacarle una foto: es la referencia para el día de la falla.' },
  { n: 'Una PC sin red', s: ['g', 'g', 'b', 'o', 'g', 'b', 'o'], x: 'LAN 1 está apagada: el router no detecta a nadie en ese puerto. Lo demás funciona.', y: '¿La PC está encendida? Después, prueba su cable en LAN 3. Si enciende, el puerto está mal. Si no, es el cable o la PC.' },
  { n: 'Nadie navega', s: ['g', 'g', 'b', 'b', 'g', 'o', 'o'], x: 'La red de la casa trabaja. La luz de Internet está apagada: no hay enlace con el módem.', y: 'Mira el módem: ¿tiene energía? Después, el cable que va del módem al puerto Internet.' },
  { n: 'Solo falla el Wi-Fi', s: ['g', 'g', 'o', 'b', 'g', 'b', 'o'], x: 'La radio está apagada. Muchos equipos tienen un botón que la apaga, y se aprieta sin querer.', y: 'Busca el botón o el ajuste. Si no enciende, la radio puede estar dañada.' },
  { n: 'Todo apagado', s: ['o', 'o', 'o', 'o', 'o', 'o', 'o'], x: 'Ni siquiera hay energía. Las demás luces no dicen nada.', y: 'Prueba el tomacorriente con otro aparato, y después el transformador. Verifica voltaje, corriente y polaridad antes de usar otro.' },
  { n: 'No termina de arrancar', s: ['g', 'a', 'o', 'o', 'o', 'o', 'o'], x: 'Tiene energía y el sistema no carga.', y: 'Espera cinco minutos. Si sigue igual, suele ser una actualización que se cortó: el fabricante indica cómo recuperarlo.' },
];
const W: Record<L, string> = { o: 'apagada', g: 'fija', b: 'parpadea', a: 'ámbar' };
/** Leer las luces de un router inalámbrico. */
@Component({
  selector: 'lab-led-read',
  template: `<div class="lab"><div class="row" role="group" aria-label="Situación">@for (c of SCENES; track c.n; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="k() === i" (click)="k.set(i); open.set(false)">{{ c.n }}</button> }</div>
    <ul>@for (n of LEDS; track n; let i = $index) { <li><i [class]="s().s[i]"></i><b>{{ n }}</b><small>{{ W[s().s[i]] }}</small></li> }</ul>
    <p class="say" aria-live="polite">{{ s().x }}@if (open()) { &ngsp;<strong>{{ s().y }}</strong> }</p>
    <button class="btn" type="button" [disabled]="open()" (click)="open.set(true)">¿Qué harías?</button></div>`,
  styles: `ul{list-style:none;display:grid;grid-template-columns:repeat(7,1fr);gap:.4rem;padding:1rem .8rem!important;margin:1.1rem 0!important;border:1px solid var(--line);border-radius:14px;background:var(--bg)}li{margin:0!important;padding:0!important;display:grid;justify-items:center;gap:.3rem;text-align:center;line-height:1.3}li b{font-size:.95rem}small{font-size:.88rem;color:var(--ink-2)}i{width:18px;height:18px;border-radius:50%;background:var(--line)}i.g,i.b{background:var(--ok)}i.a{background:var(--p2)}i.b{animation:p .7s steps(1) infinite}@keyframes p{50%{opacity:.2}}.say{min-height:7.5rem}@media(max-width:680px){ul{grid-template-columns:repeat(4,1fr);row-gap:1rem}}@media(prefers-reduced-motion:reduce){i.b{animation:none;outline:3px dotted var(--ok);outline-offset:3px}}`,
})
export class LedReadLab {
  protected readonly SCENES = SCENES; protected readonly LEDS = LEDS; protected readonly W = W;
  protected readonly k = signal(0); protected readonly open = signal(false);
  protected readonly s = computed(() => SCENES[this.k()]);
}
