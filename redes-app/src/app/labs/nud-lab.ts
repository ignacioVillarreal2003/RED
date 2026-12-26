import { Component, computed, signal } from '@angular/core';

export type St = 'none' | 'INCOMPLETE' | 'REACHABLE' | 'STALE' | 'DELAY' | 'PROBE';
export type Ev = 'send' | 'time' | 'tcp';
/** Qué hace la caché con una entrada. `up`: el vecino está encendido. */
export function nud(s: St, e: Ev, up: boolean): [St, string] {
  if (e === 'tcp') {
    if (s === 'none' || s === 'INCOMPLETE') return [s, 'Todavía no hay una conversación. Primero hace falta enviar algo.'];
    if (!up) return [s, 'PC2 está apagada: no llega ninguna confirmación.'];
    return ['REACHABLE', 'PC2 confirmó datos que PC1 le había enviado. Es una prueba de que recibe, y la entrada vuelve a estar fresca sin gastar una pregunta.'];
  }
  if (e === 'send') switch (s) {
    case 'none': return ['INCOMPLETE', 'No hay ninguna entrada. PC1 crea una sin MAC, deja el paquete en espera y pregunta al grupo de PC2.'];
    case 'INCOMPLETE': return [s, 'El paquete se suma a la espera. La pregunta ya salió.'];
    case 'STALE': return ['DELAY', 'PC1 envía el paquete con la MAC que tenía, sin demorarlo, y se da 5 segundos para recibir alguna señal de PC2.'];
    case 'REACHABLE': return [s, 'La MAC está confirmada. El paquete sale en el acto.'];
    default: return [s, 'El paquete sale con la MAC anotada. La comprobación sigue en marcha.'];
  }
  switch (s) {
    case 'none': return [s, 'No hay nada que venza.'];
    case 'INCOMPLETE': return up ? ['REACHABLE', 'PC2 contestó con su MAC. El paquete que esperaba ya salió.'] : ['none', 'Tres preguntas, una por segundo, y nadie contestó. PC1 descarta el paquete e informa que el destino es inaccesible.'];
    case 'REACHABLE': return ['STALE', 'Pasaron unos 30 segundos sin confirmaciones. La MAC se conserva, pero en duda. PC1 no pregunta hasta necesitarla.'];
    case 'STALE': return [s, 'Puede quedar así mucho tiempo. Nadie gasta mensajes en un vecino que no se usa.'];
    case 'DELAY': return ['PROBE', 'Pasaron los 5 segundos sin señales. PC1 pregunta directamente a la MAC que conoce, sin molestar al resto.'];
    default: return up ? ['REACHABLE', 'PC2 contestó. Todo sigue igual y nadie notó la comprobación.'] : ['none', 'Tres preguntas directas sin respuesta. PC1 borra la entrada. En total tardó unos 8 segundos en darse cuenta.'];
  }
}
export const NS: { s: St; n: string; x: string }[] = [
  { s: 'INCOMPLETE', n: 'Incompleta', x: 'Preguntó y espera' }, { s: 'REACHABLE', n: 'Accesible', x: 'Confirmada hace poco' }, { s: 'STALE', n: 'Obsoleta', x: 'Sin confirmar' }, { s: 'DELAY', n: 'En demora', x: 'Usada, esperando señales' }, { s: 'PROBE', n: 'En prueba', x: 'Preguntando de nuevo' },
];
/** Vida de una entrada en la caché de vecinos. */
@Component({
  selector: 'lab-nud',
  template: `<div class="lab"><p class="h">La entrada de PC2 en la caché de PC1</p><ol>@for (n of NS; track n.s) { <li [class.on]="s() === n.s" [attr.aria-current]="s() === n.s ? 'true' : null"><b>{{ n.n }}</b><span class="num">{{ n.s }}</span><em>{{ n.x }}</em></li> }</ol>
    <p class="e"><b>Ahora:</b>&ngsp;<span class="num">{{ s() === 'none' ? 'sin entrada' : '2001:db8:50:11::22  ' + (s() === 'INCOMPLETE' ? '(sin MAC)' : 'a4:bb:6d:20:00:22') }}</span></p>
    <div class="row"><button class="btn" type="button" (click)="go('send')">Enviar un paquete</button><button class="btn" type="button" (click)="go('time')">Dejar pasar el tiempo</button><button class="btn" type="button" (click)="go('tcp')">Llega una confirmación</button></div>
    <label class="check"><input type="checkbox" [checked]="up()" (change)="up.set(!up())">PC2 está encendida</label>
    <p class="say" aria-live="polite">{{ x() }}</p></div>`,
  styles: `.h{font-weight:600;margin:0 0 .6rem!important}ol{list-style:none;padding:0!important;margin:0 0 1rem!important;display:grid;grid-template-columns:repeat(5,1fr);gap:.45rem}li{margin:0!important;padding:.6rem .7rem!important;border:2px solid var(--line);border-radius:10px;background:var(--bg);display:grid;align-content:start;gap:.1rem}li span{font-size:.8rem;color:var(--ink-2);font-weight:500}li em{font-style:normal;font-size:.9rem;line-height:1.35}li.on{border-color:var(--acc);box-shadow:inset 0 0 0 1px var(--acc)}li.on b{color:var(--acc)}.e{margin-bottom:1rem!important}.e span{overflow-wrap:anywhere}.check{margin-top:.6rem}.say{min-height:7.5rem}@media(max-width:820px){ol{grid-template-columns:1fr}li{grid-template-columns:7.5rem 1fr}li em{grid-column:2}li span{justify-self:end}}`,
})
export class NudLab {
  protected readonly NS = NS; protected readonly s = signal<St>('none'); protected readonly up = signal(true);
  protected readonly x = signal('La caché está vacía. Envía un paquete.');
  protected go(e: Ev) { const [s, x] = nud(this.s(), e, this.up()); this.s.set(s); this.x.set(x); }
}
