import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { CRUCE } from '../viz/m206';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-cruzar-switches', imports: [KIT, VizPlayer, Tries], templateUrl: './cruzar-varios-switches.html' })
export class Page {
  viz = CRUCE;
  tries: [string, string][] = [
    ['Pasa de 1 a 5 switches con la trama de 1518 bytes.', 'Almacenar y reenviar suma 12.2 µs por cada switch. Avance rápido suma 0.11. Con 5 switches, son 73 µs contra 13.'],
    ['Elige la trama de 64 bytes.', 'Almacenar y libre de fragmentos empatan: los dos esperan la trama entera. Con mensajes cortos se pierde casi toda la ventaja.'],
    ['Activa el bit cambiado. ¿Quién ocupó más enlaces?', 'Los métodos de corte. La trama inútil recorrió todo el camino. Con almacenar y reenviar no pasó de S1.'],
    ['Con la trama gigante, compara el primer enlace con el último en avance rápido.', 'Se llenan casi a la vez. La misma trama está en todos los enlaces al mismo tiempo.'],
  ];
}
