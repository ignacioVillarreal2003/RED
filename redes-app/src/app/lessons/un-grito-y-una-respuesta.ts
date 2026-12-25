import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { GRITO } from '../viz/m13';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-un-grito-y-una-respuesta', imports: [KIT, VizPlayer, Tries], templateUrl: './un-grito-y-una-respuesta.html' })
export class Page {
  viz = GRITO;
  tries: [string, string][] = [
    ['Compara el paso 2 con el 4. ¿Cuántos cables se iluminan?', 'Todos en la pregunta y dos en la respuesta. La pregunta es difusión; la respuesta va dirigida.'],
    ['Elige «un sitio de Internet». ¿Quién contesta?', 'El router. PC 1 nunca pregunta por la MAC de un equipo de otra red, porque esa pregunta no saldría de la LAN.'],
    ['¿Qué hacen los otros cuatro equipos?', 'Reciben la trama, la leen y la descartan. En una red muy grande, ese trabajo inútil se acumula.'],
  ];
}
