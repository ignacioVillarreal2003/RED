import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { ROMPECABEZAS } from '../viz/m09';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-el-rompecabezas-de-las-subredes', imports: [KIT, VizPlayer, Tries], templateUrl: './el-rompecabezas-de-las-subredes.html' })
export class Page {
  viz = ROMPECABEZAS;
  tries: [string, string][] = [
    ['Con los valores iniciales, ¿por qué no entra la oficina si hay lugar?', 'El espacio libre está partido. La oficina necesita 128 direcciones seguidas que empiecen en 0 o en 128, y las áreas chicas ocuparon las dos mitades.'],
    ['Cambia el orden a «de mayor a menor».', 'Entran las cuatro, y sobra un tramo entero al final para crecer.'],
    ['Sube Ventas de 62 a 63 equipos.', 'Su bloque pasa de 64 a 128. Con red y difusión, 63 equipos necesitan 65 direcciones, y el tamaño siguiente es el doble.'],
  ];
}
