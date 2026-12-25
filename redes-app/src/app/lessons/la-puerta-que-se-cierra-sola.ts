import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { PUERTA } from '../viz/m12';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-la-puerta-que-se-cierra-sola', imports: [KIT, VizPlayer, Tries], templateUrl: './la-puerta-que-se-cierra-sola.html' })
export class Page {
  viz = PUERTA;
  tries: [string, string][] = [
    ['Con los valores iniciales, ¿qué parte de los mensajes se pierde?', 'Cerca de la mitad. La aplicación habla cada 60 segundos y el router recuerda durante 30.'],
    ['Busca el intervalo más largo que no pierde nada.', 'Tiene que ser menor que el tiempo de olvido. Con 30 segundos de olvido, 25 alcanza.'],
    ['Baja el intervalo a 5 segundos. ¿Qué precio tiene?', 'No se pierde nada, pero son 720 señales por hora. En un teléfono, cada una despierta la radio y gasta batería.'],
  ];
}
