import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { SIERRA } from '../viz/m15';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-los-dientes-de-la-sierra', imports: [KIT, VizPlayer, Tries], templateUrl: './los-dientes-de-la-sierra.html' })
export class Page {
  viz = SIERRA;
  tries: [string, string][] = [
    ['Con una sola conexión, pon la cola en cero.', 'Después de cada pérdida baja a la mitad del enlace y tarda en volver. El uso promedio queda cerca del 75 %. Una cola moderada tapa ese hueco.'],
    ['Elige dos conexiones y mira qué pasa cuando entra la segunda.', 'Empieza con poco y termina cerca de la mitad. Ninguna sabe que la otra existe.'],
    ['Prueba con el envío UDP que no cede.', 'UDP toma lo suyo y TCP se acomoda en lo que sobra. La convivencia depende de que todos cedan.'],
  ];
}
