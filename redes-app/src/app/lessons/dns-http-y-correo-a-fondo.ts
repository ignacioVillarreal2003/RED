import { Component } from '@angular/core';
import { Actor, KIT, Msg } from '../ui/kit';

@Component({ selector: 'page-dns-http', imports: [KIT], templateUrl: './dns-http-y-correo-a-fondo.html' })
export class Page {
  actors: Actor[] = [{ label: 'Tu equipo', icon: 'laptop' }, { label: 'Recursivo', icon: 'server' }, { label: 'Raíz', icon: 'server' }, { label: '.example', icon: 'server' }, { label: 'Autoritativo', icon: 'server' }];
  msgs: Msg[] = [
    { from: 0, to: 1, label: '¿IP de www.tienda.example?', text: 'Tu equipo pregunta una sola vez y espera la respuesta final. El trabajo queda en manos del servidor recursivo.' },
    { from: 1, to: 2, label: '¿Quién sabe?', text: 'El recursivo no la tiene guardada. Empieza por un servidor raíz, que no conoce la respuesta pero sí quién administra .example.' },
    { from: 1, to: 3, label: '¿Y tienda.example?', text: 'El servidor de .example indica cuáles son los servidores de ese dominio.' },
    { from: 1, to: 4, label: '¿Y www?', text: 'El autoritativo tiene el registro original y contesta: 203.0.113.80, válido por 3600 segundos.' },
    { from: 1, to: 0, label: '203.0.113.80', text: 'El recursivo entrega la respuesta y la guarda. Durante una hora contestará a todos sin volver a preguntar.' },
  ];
}
