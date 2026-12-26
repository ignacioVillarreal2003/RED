import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { TRENZA } from '../viz/m201';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-par-turna', imports: [KIT, VizPlayer, Tries], templateUrl: './el-par-que-se-turna.html' })
export class Page {
  viz = TRENZA;
  tries: [string, string][] = [
    ['Baja las vueltas a cero. ¿Qué hilo recibe más ruido?', 'Siempre el mismo: el que quedó más cerca del cable de energía. La diferencia entre los dos hilos se suma a lo largo de todo el cable, y eso es lo que ve el receptor.'],
    ['Sube las vueltas de a una. ¿Hace falta trenzar muchísimo?', 'No. Con las primeras vueltas completas la diferencia cae casi a cero. Trenzar más sirve para frecuencias más altas, donde la señal cambia dentro de una misma vuelta.'],
    ['Pon media vuelta, y después una entera.', 'Con media vuelta el turno queda a mitad de camino y sobra ruido. Con una entera, cada hilo pasó el mismo tiempo cerca y lejos.'],
    ['Con el par trenzado, acerca la fuente al máximo.', 'Los dos hilos reciben mucho más ruido, y la diferencia sigue siendo pequeña. Aun así crece un poco: por eso se separan los cables de datos de los eléctricos.'],
  ];
}
