import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { CASCADA } from '../viz/m16';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-la-cascada-de-una-pagina', imports: [KIT, VizPlayer, Tries], templateUrl: './la-cascada-de-una-pagina.html' })
export class Page {
  viz = CASCADA;
  tries: [string, string][] = [
    ['Con HTTP/1.1, busca las esperas entre un archivo y otro de la misma conexión.', 'Cada conexión pide de a uno y espera una ida y vuelta entre pedidos. Con seis conexiones, los archivos salen en tandas.'],
    ['Cambia a HTTP/2.', 'Todos los pedidos salen juntos y las descargas quedan seguidas. Se gana más cuanto mayor es la ida y vuelta.'],
    ['Compara duplicar la velocidad con reducir a la mitad la ida y vuelta. Prueba 30 kB y después 200 kB.', 'Con muchos archivos pequeños manda la distancia. Con archivos grandes manda la velocidad.'],
  ];
}
