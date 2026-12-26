import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { ESPERA } from '../viz/m205';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-paquete-espera', imports: [KIT, VizPlayer, Tries], templateUrl: './el-paquete-que-espera.html' })
export class Page {
  viz = ESPERA;
  tries: [string, string][] = [
    ['Elige PC2 y detente en el tercer paso. ¿Cuántos sistemas leyeron la pregunta?', 'Uno, de cuatro que recibieron la trama. Los anillos grises marcan las tarjetas que la descartaron sin avisar.'],
    ['Elige «Un servidor de otra red». ¿Quién contesta?', 'R1. La pregunta es por la MAC de la puerta de enlace. El servidor no se entera de que hubo una pregunta.'],
    ['En ese mismo caso, sigue al paquete original en el quinto paso.', 'Cruza R1 y llega al servidor. La solicitud, en cambio, se detuvo en R1: su alcance es un solo enlace.'],
    ['Compara el primer paso con el último.', 'La espera ocurre una sola vez. Es la causa de que el primer ping a un vecino tarde más que los siguientes.'],
  ];
}
