import { Component } from '@angular/core';
import { Actor, KIT, Msg } from '../ui/kit';
import { BubbleLab } from '../labs/bubble-lab';

@Component({ selector: 'page-burbuja', imports: [KIT, BubbleLab], templateUrl: './la-burbuja-de-un-dispositivo.html' })
export class Page {
  actors: Actor[] = [{ label: 'Tu PC', icon: 'pc' }, { label: 'Router', icon: 'router' }, { label: 'DNS', icon: 'server' }, { label: 'Web', icon: 'server' }];
  msgs: Msg[] = [
    { from: 0, to: 1, label: '¿Quién soy aquí?', text: 'La PC acaba de conectarse y no tiene dirección. Pregunta a toda la red local, porque todavía no sabe a quién dirigirse. Es DHCP.' },
    { from: 1, to: 0, label: 'Tus tres datos', text: 'El router le asigna una dirección IP con su máscara, y le informa la puerta de enlace y el servidor DNS.' },
    { from: 0, to: 2, label: '¿IP de example.com?', text: 'La PC conoce el nombre, pero necesita una dirección. La consulta sale por el router, porque el servidor DNS está en otra red.' },
    { from: 2, to: 0, label: '203.0.113.10', text: 'DNS devuelve la dirección. Ya hay un destino que escribir en el paquete.' },
    { from: 0, to: 3, label: 'Quiero la página', text: 'La PC compara direcciones, ve que el destino está en otra red y entrega el paquete a la puerta de enlace. IP lo lleva hasta el final, como una carta.' },
    { from: 3, to: 0, label: 'Partes 1, 2 y 4', text: 'La página llega dividida. La PC nota un hueco en la numeración: falta la tercera parte.' },
    { from: 0, to: 3, label: 'Me falta la 3', text: 'Las confirmaciones de TCP muestran hasta dónde se recibió todo sin huecos.' },
    { from: 3, to: 0, label: 'Parte 3', text: 'El servidor reenvía solo esa parte. TCP ordena todo y entrega la página completa al navegador.' },
  ];
}
