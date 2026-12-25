import { Component, computed, signal } from '@angular/core';

const C = ['ipconfig', 'ping', 'tracert', 'nslookup', 'netstat'];
const Q = [
  { q: '¿Mi equipo tiene una dirección IP?', a: 0, w: 'Muestra la dirección, la máscara y la puerta de enlace.' },
  { q: '¿El router me contesta?', a: 1, w: 'Un ping a la puerta de enlace lo dice en cuatro segundos.' },
  { q: '¿En qué parte del camino se detiene?', a: 2, w: 'Muestra los routers uno por uno. El último que contesta orienta la búsqueda.' },
  { q: '¿Qué dirección tiene este nombre?', a: 3, w: 'Consulta a DNS sin intentar conectarse con el sitio.' },
  { q: '¿Qué conexiones tengo abiertas?', a: 4, w: 'Muestra cada conexión con sus direcciones, sus puertos y su estado.' },
];
const NO = ['ipconfig solo mira tu propio equipo. No prueba si la red funciona.', 'ping dice si alguien contesta, no por dónde se llega ni qué configuración tienes.', 'tracert muestra el camino. Para una pregunta más simple es un rodeo.', 'nslookup solo habla con DNS. No prueba la conexión con el sitio.', 'netstat muestra lo que ya está conectado. No prueba nada nuevo.'];
/** Elegir el comando adecuado para cada pregunta. */
@Component({
  selector: 'lab-toolbox',
  template: `<div class="lab"><div class="qs" role="group" aria-label="Pregunta">@for (x of Q; track x.q; let i = $index) { <button type="button" [attr.aria-pressed]="k() === i" (click)="k.set(i); c.set(-1)">{{ x.q }}</button> }</div>
    <p class="q">¿Con qué comando lo averiguas?</p><div class="row" role="group" aria-label="Comando">@for (x of C; track x; let i = $index) { <button class="btn num" type="button" [attr.aria-pressed]="c() === i" (click)="c.set(i)">{{ x }}</button> }</div>
    <p class="say" aria-live="polite">@if (c() < 0) { Elige un comando. } @else { <strong [class]="ok() ? 'ok' : 'bad'">{{ ok() ? 'Ese es.' : 'Hay uno mejor.' }}</strong> {{ ok() ? Q[k()].w : NO[c()] }} }</p></div>`,
  styles: `.qs{display:grid;gap:.4rem}.qs button{text-align:left;border:2px solid var(--line);background:var(--bg);border-radius:10px;padding:.6rem .9rem;min-height:44px}.qs button:hover{border-color:var(--ink-2)}.qs [aria-pressed='true']{border-color:var(--acc);background:var(--tint)}.q{margin:1.1rem 0 .5rem!important;font-weight:600}.say{margin-top:1.1rem!important}.say .ok{color:var(--ok)}.say .bad{color:var(--bad)}`,
})
export class ToolboxLab {
  protected readonly C = C; protected readonly Q = Q; protected readonly NO = NO;
  protected readonly k = signal(0);
  protected readonly c = signal(-1);
  protected readonly ok = computed(() => this.c() === Q[this.k()].a);
}
