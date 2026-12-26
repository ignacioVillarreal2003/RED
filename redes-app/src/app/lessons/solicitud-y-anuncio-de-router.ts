import { Component } from '@angular/core';
import { Actor, KIT, Msg, Part } from '../ui/kit';
import { RaWaitLab } from '../labs/ra-wait-lab';

@Component({ selector: 'page-rs-ra', imports: [KIT, RaWaitLab], templateUrl: './solicitud-y-anuncio-de-router.html' })
export class Page {
  actors: Actor[] = [{ label: 'PC1', icon: 'pc' }, { label: 'R1', icon: 'router' }, { label: 'Vecinos', icon: 'laptop' }];
  msgs: Msg[] = [
    { from: 0, to: 1, label: 'Solicitud (RS)', text: 'PC1 acaba de encenderse y ya tiene su dirección fe80. Pregunta a ff02::2, el grupo de todos los routers: «¿Hay alguno?».' },
    { from: 1, to: 1, label: 'R1 prepara el anuncio', text: 'R1 no consulta ninguna lista. Los datos salen de la configuración de esa interfaz.' },
    { from: 1, to: 0, label: 'Anuncio (RA)', text: 'Contesta desde fe80::1 a ff02::1, el grupo de todos los nodos. Lleva el prefijo, su longitud y los indicadores.' },
    { from: 1, to: 2, label: 'El mismo anuncio', text: 'Como va dirigido a todos, los vecinos también lo reciben y renuevan lo que ya sabían.' },
    { from: 0, to: 0, label: 'PC1 se configura', text: 'Arma su dirección global, comprueba que nadie la use y anota fe80::1 como puerta de enlace. R1 no sabe qué dirección eligió.' },
  ];
  parts: Part[] = [
    { t: 'de fe80::1', n: 'Origen', d: 'La dirección de enlace local de R1. El equipo la guarda como puerta de enlace. No hay un campo que diga «mi puerta de enlace es tal».' },
    { t: 'a ff02::1', n: 'Destino', d: 'Todos los nodos del enlace.' },
    { t: 'router: 1800 s', n: 'Vigencia del router', d: 'Durante cuánto tiempo R1 se ofrece como salida. Un cero significa «no me uses».' },
    { t: 'A O M', n: 'Indicadores', d: 'Dicen cómo conseguir la dirección y el resto de los datos. En la próxima página los activas uno por uno.' },
    { t: '2001:db8:50:11::/64', n: 'Prefijo', d: 'La red de esa interfaz. Incluye su propia vigencia y si las direcciones están en este mismo enlace.' },
    { t: 'DNS', n: 'Servidores DNS', d: 'Opcional. Un router Cisco no lo incluye si no se lo pides.' },
  ];
}
