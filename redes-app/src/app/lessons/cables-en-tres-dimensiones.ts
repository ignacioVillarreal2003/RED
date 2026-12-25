import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { CABLES } from '../viz/m06';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-cables-en-tres-dimensiones', imports: [KIT, VizPlayer, Tries], templateUrl: './cables-en-tres-dimensiones.html' })
export class Page {
  viz = CABLES;
  tries: [string, string][] = [
    ['En el par trenzado, compara el paso de giro de los cuatro pares.', 'Todos son distintos. Si giraran igual, dos pares vecinos quedarían siempre enfrentados y se contagiarían la señal.'],
    ['En el coaxial, gira la escena hasta ver la punta. ¿Dónde está el conductor?', 'Exactamente en el centro. La señal es un campo entre él y la malla, y necesita que la distancia sea pareja.'],
    ['En la fibra, compara los dos rayos.', 'Uno rebota más veces y recorre más camino, así que llega después. Esa diferencia ensancha los pulsos y limita la distancia de la fibra multimodo. La monomodo es tan fina que solo admite un camino.'],
  ];
}
