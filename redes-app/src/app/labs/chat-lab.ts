import { Component, computed, signal } from '@angular/core';

/** Mensajes entre pares y a través de un servicio, con el destinatario conectado o no. */
@Component({
  selector: 'lab-chat',
  template: `<div class="lab"><div class="row" role="group" aria-label="Cómo viajan los mensajes"><button class="btn" type="button" [attr.aria-pressed]="!s()" (click)="s.set(false)">Directo entre los dos</button><button class="btn" type="button" [attr.aria-pressed]="s()" (click)="s.set(true)">A través del servicio</button></div>
    <label class="check c"><input type="checkbox" [checked]="on()" (change)="on.set(!on())">El destinatario está conectado</label>
    <div class="b"><section class="hit"><b>Kishori</b><span>«Reunión esta noche»</span></section>@if (s()) { <section class="hit"><b>Servidor</b><span>{{ on() ? 'Lo reenvía' : 'Lo guarda' }}</span></section> }<section [class.hit]="on()" [class.off]="!on()"><b>Madhav</b><span>{{ on() ? 'Recibe el mensaje' : 'Desconectado' }}</span></section></div>
    <p class="say" aria-live="polite"><strong [class]="on() || s() ? 'ok' : 'bad'">{{ m()[0] }}</strong> {{ m()[1] }}</p></div>`,
  styles: `.c{margin:.9rem 0}.b{display:flex;gap:.6rem;margin:0 0 1.1rem}section{flex:1 1 0;min-width:0;background:var(--bg);border:2px solid var(--line);border-radius:12px;padding:.8rem;display:grid;line-height:1.4}section span{font-size:.93rem;color:var(--ink-2)}.hit{border-color:var(--acc)}.off{border-style:dashed;border-color:var(--ink-2)}.say .ok{color:var(--ok)}.say .bad{color:var(--bad)}@media(max-width:520px){.b{flex-direction:column}}`,
})
export class ChatLab {
  protected readonly s = signal(false);
  protected readonly on = signal(true);
  protected readonly m = computed(() => this.s() ? (this.on() ? ['Llega al instante.', 'Pasa por un intermediario, pero no se nota. Con cifrado de extremo a extremo, el servicio transporta el mensaje sin poder leerlo.'] : ['Llegará cuando se conecte.', 'El servidor siempre está encendido y puede esperar. Por eso las aplicaciones más usadas trabajan así.']) : this.on() ? ['Llega al instante.', 'Es el esquema de la figura del curso: cada equipo es cliente cuando envía y servidor cuando recibe.'] : ['No hay quien lo reciba.', 'Los dos tienen que estar conectados al mismo tiempo. Además, primero hay que saber en qué dirección está el otro.']);
}
