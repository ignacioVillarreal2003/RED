import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { ANTENA } from '../viz/m03';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-la-forma-de-una-antena', imports: [KIT, VizPlayer, Tries], templateUrl: './la-forma-de-una-antena.html' })
export class Page {
  viz = ANTENA;
  tries: [string, string][] = [
    ['Compara la antena ideal con la varilla. ¿Quién pierde?', 'El piso de arriba. La varilla deja un hueco en la dirección de su propio eje y usa esa energía para llegar más lejos hacia los costados.'],
    ['Elige la omnidireccional y sube la concentración. ¿Es siempre mejor?', 'Gana quien está en el mismo piso y pierde quien está arriba o abajo. Una antena de más ganancia no crea energía: la reparte de otra manera.'],
    ['Con la direccional, busca el giro que le sirve al teléfono de atrás.', 'Con 180° recibe el máximo, y al de adelante le llega unas 250 veces menos. Sirve para unir dos puntos fijos.'],
  ];
}
