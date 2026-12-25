import { Component } from '@angular/core';
import { Actor, KIT, Msg } from '../ui/kit';

@Component({ selector: 'page-arp-mas', imports: [KIT], templateUrl: './arp-mas-alla-de-la-pregunta.html' })
export class Page {
  actors: Actor[] = [{ label: 'Víctima', icon: 'laptop' }, { label: 'Atacante', icon: 'pc' }, { label: 'Router', icon: 'router' }];
  msgs: Msg[] = [
    { from: 1, to: 0, label: '«La .1 soy yo»', text: 'Una respuesta ARP que nadie pidió. La víctima actualiza su tabla: la IP del router queda asociada a la MAC del atacante.' },
    { from: 1, to: 2, label: '«La .20 soy yo»', text: 'Lo mismo hacia el router, que ahora cree que la víctima está en la MAC del atacante.' },
    { from: 0, to: 1, label: 'Tráfico hacia Internet', text: 'La víctima cree enviarlo al router. Lo recibe el atacante.' },
    { from: 1, to: 2, label: 'Lo reenvía', text: 'Para que nadie note nada, pasa los datos al router. Quedó en el medio: ve todo lo que no vaya cifrado.' },
  ];
}
