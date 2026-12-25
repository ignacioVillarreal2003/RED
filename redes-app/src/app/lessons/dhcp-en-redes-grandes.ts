import { Component } from '@angular/core';
import { Actor, KIT, Msg } from '../ui/kit';

@Component({ selector: 'page-dhcp-grandes', imports: [KIT], templateUrl: './dhcp-en-redes-grandes.html' })
export class Page {
  actors: Actor[] = [{ label: 'Cliente', icon: 'laptop' }, { label: 'Router (relay)', icon: 'router' }, { label: 'Servidor DHCP', icon: 'server' }];
  msgs: Msg[] = [
    { from: 0, to: 1, label: 'Descubrimiento', text: 'Es una difusión. En condiciones normales moriría en el router, porque un router no reenvía difusiones.' },
    { from: 1, to: 2, label: 'Descubrimiento, reenviado', text: 'El router está configurado como agente de retransmisión. Lo convierte en un mensaje para el servidor y anota la dirección de la interfaz por donde entró: 10.4.30.1.' },
    { from: 2, to: 1, label: 'Oferta', text: 'El servidor mira esa anotación, elige el pool de 10.4.30.0/24 y ofrece una dirección de esa red.' },
    { from: 1, to: 0, label: 'Oferta', text: 'El router la entrega en la red del cliente.' },
    { from: 0, to: 2, label: 'Solicitud', text: 'El cliente acepta. El mensaje sigue el mismo camino, a través del router.' },
    { from: 2, to: 0, label: 'Confirmación', text: 'Queda registrada. Un único servidor atendió a una red en la que ni siquiera está conectado.' },
  ];
}
