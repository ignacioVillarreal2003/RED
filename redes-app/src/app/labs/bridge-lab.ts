import { Component, computed, signal } from '@angular/core';
import { Player } from '../ui/player';

interface St { at: number; p: '6' | '4' | '46'; t: string; d: string }
const T: { n: string; s: [string, string][]; m: St[] }[] = [
  { n: 'Doble pila', s: [['Tu PC', 'IPv4 e IPv6'], ['Router', 'IPv4 e IPv6'], ['Internet', 'IPv4 e IPv6'], ['Sitio A', 'IPv4 e IPv6'], ['Sitio B', 'Solo IPv4']], m: [
    { at: 0, p: '6', t: 'Hacia el sitio A.', d: 'El sitio A tiene dirección IPv6, así que tu PC arma un paquete IPv6.' },
    { at: 2, p: '6', t: 'Viaja tal cual.', d: 'Todos los equipos del camino entienden IPv6. Nadie lo envuelve ni lo traduce: es IPv6 nativo.' },
    { at: 3, p: '6', t: 'Llega al sitio A.', d: 'Es el mismo paquete que salió.' },
    { at: 0, p: '4', t: 'Ahora, el sitio B.', d: 'Solo tiene IPv4. Tu PC también lo habla, así que usa esa versión.' },
    { at: 4, p: '4', t: 'Llega al sitio B.', d: 'Con doble pila, cada conversación usa la versión que ambos comparten.' },
  ] },
  { n: 'Tunelización', s: [['PC1', 'Solo IPv6'], ['Router A', 'IPv4 e IPv6'], ['Red', 'Solo IPv4'], ['Router B', 'IPv4 e IPv6'], ['PC2', 'Solo IPv6']], m: [
    { at: 0, p: '6', t: 'Sale de PC1.', d: 'Es un paquete IPv6 común. PC1 no sabe que habrá un túnel.' },
    { at: 1, p: '46', t: 'El router A lo envuelve.', d: 'Lo mete entero dentro de un paquete IPv4 dirigido al router B.' },
    { at: 2, p: '46', t: 'Cruza la red IPv4.', d: 'Los equipos del medio solo ven un paquete IPv4 más. No saben qué lleva adentro.' },
    { at: 3, p: '6', t: 'El router B lo desenvuelve.', d: 'Quita el sobre IPv4 y recupera el paquete original.' },
    { at: 4, p: '6', t: 'Llega a PC2.', d: 'Para los dos extremos, todo fue IPv6.' },
  ] },
  { n: 'Traducción', s: [['PC1', 'Solo IPv6'], ['Red', 'Solo IPv6'], ['Router', 'NAT64'], ['Red', 'Solo IPv4'], ['PC2', 'Solo IPv4']], m: [
    { at: 0, p: '6', t: 'Sale de PC1.', d: 'PC1 solo habla IPv6 y envía un paquete IPv6.' },
    { at: 2, p: '6', t: 'Llega al router NAT64.', d: 'El router entiende los dos idiomas.' },
    { at: 2, p: '4', t: 'Lo traduce.', d: 'No lo envuelve: crea un encabezado IPv4 nuevo que reemplaza al de IPv6. Los datos son los mismos.' },
    { at: 4, p: '4', t: 'Llega a PC2.', d: 'PC2 recibe un paquete IPv4 y cree que se lo envió el router.' },
    { at: 0, p: '6', t: 'La respuesta hace lo contrario.', d: 'Vuelve en IPv4 hasta el router, que la convierte a IPv6 para PC1.' },
  ] },
];
/** Las tres técnicas de transición, paso a paso. */
@Component({
  selector: 'lab-bridge',
  imports: [Player],
  template: `<div class="lab"><div class="row" role="group" aria-label="Técnica">@for (t of T; track t.n; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="k() === i" (click)="k.set(i); at.set(0)">{{ t.n }}</button> }</div>
    <ol>@for (s of c().s; track $index; let i = $index) { <li [class.now]="i === m().at" [class.f]="s[1] === 'Solo IPv4'" [class.x]="s[1] === 'Solo IPv6'"><b>{{ s[0] }}</b><span>{{ s[1] }}</span></li> }</ol>
    <div class="p" role="img" [attr.aria-label]="m().p === '46' ? 'Paquete IPv6 dentro de un paquete IPv4' : 'Paquete IPv' + m().p">@if (m().p === '6') { <div class="k6"><b>IPv6</b><span>Datos</span></div> } @else if (m().p === '4') { <div class="k4"><b>IPv4</b><span>Datos</span></div> } @else { <div class="k4"><b>IPv4</b><div class="k6"><b>IPv6</b><span>Datos</span></div></div> }</div>
    <app-player [total]="5" [(at)]="at" [delay]="3000" />
    <p class="say" aria-live="polite"><strong>{{ m().t }}</strong> {{ m().d }}</p></div>`,
  styles: `ol{list-style:none;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:.5rem;padding:0!important;margin:1.1rem 0!important}li{margin:0!important;padding:.6rem .7rem!important;background:var(--bg);border:2px solid var(--line);border-top:6px solid var(--ink-2);border-radius:8px;display:grid;line-height:1.3;align-content:start}li::before{content:none!important}li span{font-size:.88rem;color:var(--ink-2)}.f{border-top-color:var(--p2)}.x{border-top-color:var(--p1)}.now{border-color:var(--ink);box-shadow:0 0 0 2px var(--ink)}.p{min-height:6.2rem;display:grid;align-items:center;justify-content:center;margin-bottom:1rem}.k4,.k6{border-radius:10px;border:3px solid;padding:.6rem .9rem;display:flex;gap:.9rem;align-items:center}.k4{border-color:var(--p2);background:color-mix(in oklab,var(--p2) 18%,var(--bg))}.k6{border-color:var(--p1);background:color-mix(in oklab,var(--p1) 22%,var(--bg))}.p span{background:var(--bg);border-radius:6px;padding:.3rem .8rem}@media(max-width:680px){ol{grid-template-columns:minmax(0,1fr);gap:4px}li{grid-template-columns:1fr auto;border-top-width:2px;border-left-width:6px;border-top-color:var(--line);align-items:baseline}.f{border-top-color:var(--line);border-left-color:var(--p2)}.x{border-top-color:var(--line);border-left-color:var(--p1)}li.now{border-color:var(--ink)}}`,
})
export class BridgeLab {
  protected readonly T = T;
  protected readonly k = signal(0);
  protected readonly at = signal(0);
  protected readonly c = computed(() => T[this.k()]);
  protected readonly m = computed(() => this.c().m[this.at()]);
}
