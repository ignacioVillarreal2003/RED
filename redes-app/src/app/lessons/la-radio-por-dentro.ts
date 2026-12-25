import { Component } from '@angular/core';
import { Actor, KIT, Msg } from '../ui/kit';

@Component({ selector: 'page-radio-por-dentro', imports: [KIT], templateUrl: './la-radio-por-dentro.html' })
export class Page {
  actors: Actor[] = [{ label: 'Laptop', icon: 'laptop' }, { label: 'Punto de acceso', icon: 'ap' }, { label: 'Teléfono', icon: 'phone' }];
  msgs: Msg[] = [
    { from: 0, to: 0, label: 'Escucha', text: 'La laptop quiere enviar. Primero comprueba que nadie esté transmitiendo en el canal.' },
    { from: 0, to: 0, label: 'Espera al azar', text: 'El canal está libre, pero no arranca enseguida. Espera un tiempo breve elegido al azar, por si alguien más estaba esperando lo mismo.' },
    { from: 0, to: 1, label: 'Datos', text: 'Transmite. El teléfono también la escucha y sabe que tiene que callarse.' },
    { from: 1, to: 0, label: 'Confirmación', text: 'El punto de acceso confirma. Si la confirmación no llega, la laptop supone que hubo un choque y lo intenta de nuevo.' },
    { from: 2, to: 1, label: 'Datos del teléfono', text: 'Ahora le toca al teléfono, que siguió los mismos pasos. En un canal habla uno por vez.' },
  ];
}
