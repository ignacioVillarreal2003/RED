import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { ESPERA } from '../viz/m05';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-esperar-y-repetir', imports: [KIT, VizPlayer, Tries], templateUrl: './esperar-y-repetir.html' })
export class Page {
  viz = ESPERA;
  tries: [string, string][] = [
    ['Con un solo mensaje permitido, mira cuántos se entregan por segundo. Después permite ocho.', 'La cantidad crece casi en proporción. El enlace estaba vacío la mayor parte del tiempo, esperando respuestas.'],
    ['Baja la espera por debajo de la ida y vuelta.', 'El emisor repite mensajes que no se habían perdido. Aparecen duplicados y el enlace trabaja de más.'],
    ['Sube la pérdida al 40 % y la espera al máximo.', 'Todo se entrega, pero con pausas larguísimas. Elegir bien la espera es tan importante como repetir.'],
  ];
}
