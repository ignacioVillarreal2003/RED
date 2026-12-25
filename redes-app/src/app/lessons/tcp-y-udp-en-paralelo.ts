import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { CARRILES } from '../viz/m15';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-tcp-y-udp-en-paralelo', imports: [KIT, VizPlayer, Tries], templateUrl: './tcp-y-udp-en-paralelo.html' })
export class Page {
  viz = CARRILES;
  tries: [string, string][] = [
    ['Pon la pérdida en cero.', 'Los dos carriles van a la par. TCP solo tiene un costo extra al principio, para saludar, que aquí no se muestra.'],
    ['Sube la pérdida al 20 %. ¿Qué pasa con lo que llega después de un hueco?', 'TCP lo retiene hasta completar el orden. UDP lo entrega enseguida y deja el hueco.'],
    ['Aumenta la demora en notar la pérdida.', 'El hueco es el mismo, pero TCP queda detenido mucho más tiempo. En una llamada eso sería un silencio largo.'],
  ];
}
