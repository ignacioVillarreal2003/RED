import { Component } from '@angular/core';
import { Actor, KIT, Msg } from '../ui/kit';
import { NsNaLab } from '../labs/ns-na-lab';

@Component({ selector: 'page-nd-ns-na', imports: [KIT, NsNaLab], templateUrl: './pregunta-y-respuesta-entre-vecinos.html' })
export class Page {
  actors: Actor[] = [{ label: 'PC1', icon: 'pc' }, { label: 'PC2', icon: 'laptop' }, { label: 'Los demás', icon: 'printer' }];
  msgs: Msg[] = [
    { from: 0, to: 0, label: 'Un paquete en espera', text: 'PC1 tiene un paquete para 2001:db8:50:11::22. Busca en su caché de vecinos y no encuentra la MAC. Guarda el paquete.' },
    { from: 0, to: 2, label: 'Solicitud (NS)', text: 'Pregunta al grupo de nodo solicitado de esa dirección. El switch copia la trama por todos los puertos, y las tarjetas que no están en el grupo la descartan.' },
    { from: 0, to: 1, label: 'La misma solicitud', text: 'La tarjeta de PC2 sí está en el grupo. La deja pasar, y el sistema comprueba que la dirección buscada es la suya.' },
    { from: 1, to: 1, label: 'PC2 anota a PC1', text: 'La pregunta traía la dirección y la MAC de quien pregunta. PC2 las guarda antes de contestar, porque pronto va a necesitarlas.' },
    { from: 1, to: 0, label: 'Anuncio (NA)', text: 'La respuesta va directamente a PC1: «Esa dirección es mía y esta es mi MAC».' },
    { from: 0, to: 1, label: 'El paquete sale', text: 'PC1 completa su caché, pone la MAC en la trama y envía lo que esperaba. Los paquetes siguientes salen sin preguntar.' },
  ];
}
