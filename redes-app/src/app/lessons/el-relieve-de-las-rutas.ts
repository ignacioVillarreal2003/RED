import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { RELIEVE } from '../viz/m14';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-el-relieve-de-las-rutas', imports: [KIT, VizPlayer, Tries], templateUrl: './el-relieve-de-las-rutas.html' })
export class Page {
  viz = RELIEVE;
  tries: [string, string][] = [
    ['Sube el costo de A–B hasta 12. ¿Por dónde va el tráfico de A?', 'Se pasa a C. Los costos son lo que decide, no la distancia en el dibujo.'],
    ['Corta el enlace E–G.', 'E sube, porque quedó más lejos del destino. Todo el relieve se reacomoda y el tráfico baja por F.'],
    ['Cambia el destino a A.', 'El relieve se invierte. Hay un relieve distinto para cada destino, y cada router guarda solo el próximo paso.'],
  ];
}
