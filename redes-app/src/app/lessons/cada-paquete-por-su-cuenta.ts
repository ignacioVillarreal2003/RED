import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { CAMINOS } from '../viz/m08';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-cada-paquete-por-su-cuenta', imports: [KIT, VizPlayer, Tries], templateUrl: './cada-paquete-por-su-cuenta.html' })
export class Page {
  viz = CAMINOS;
  tries: [string, string][] = [
    ['Con los tres caminos activos, mira el orden de llegada.', 'Los números salen en orden y llegan mezclados, porque los caminos tardan distinto.'],
    ['Cambia el reparto a «toda la conversación por uno».', 'Vuelven a llegar en orden. Es lo que hacen los routers reales cuando tienen dos caminos iguales: mantienen junta cada conversación.'],
    ['Corta el camino que se está usando.', 'Se pierde lo que iba por él. Los siguientes salen por otro sin que el origen haga nada.'],
  ];
}
