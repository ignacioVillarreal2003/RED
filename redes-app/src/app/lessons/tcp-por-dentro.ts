import { Component } from '@angular/core';
import { Actor, Bar, KIT, Msg } from '../ui/kit';

@Component({ selector: 'page-tcp-por-dentro', imports: [KIT], templateUrl: './tcp-por-dentro.html' })
export class Page {
  actors: Actor[] = [{ label: 'Cliente', icon: 'laptop' }, { label: 'Servidor', icon: 'server' }];
  msgs: Msg[] = [
    { from: 0, to: 1, label: 'FIN', text: 'El cliente avisa que no va a enviar más. Todavía puede recibir.' },
    { from: 1, to: 0, label: 'ACK', text: 'El servidor confirma. Queda en CLOSE_WAIT: su programa aún tiene que cerrar.' },
    { from: 1, to: 0, label: 'FIN', text: 'Cuando termina de enviar lo pendiente, cierra su lado.' },
    { from: 0, to: 1, label: 'ACK', text: 'El cliente confirma y espera un rato en TIME_WAIT, por si esta última confirmación se pierde y tiene que repetirla.' },
  ];
  cwnd: Bar[] = [
    { n: 'Vuelta 1', v: 10, t: '10' }, { n: 'Vuelta 2', v: 20, t: '20' }, { n: 'Vuelta 3', v: 40, t: '40' }, { n: 'Vuelta 4', v: 80, t: '80, pérdida' },
    { n: 'Vuelta 5', v: 40, t: '40' }, { n: 'Vuelta 6', v: 41, t: '41' }, { n: 'Vuelta 7', v: 42, t: '42' },
  ];
}
