import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { ADUANA } from '../viz/m12';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-la-aduana-de-la-red', imports: [KIT, VizPlayer, Tries], templateUrl: './la-aduana-de-la-red.html' })
export class Page {
  viz = ADUANA;
  tries: [string, string][] = [
    ['En el paso 3, los dos equipos usan el puerto 50000. ¿Cómo los distingue el router?', 'Con el puerto de salida, que elige él: 40001 para uno y 40002 para el otro. Ese número es la clave de la tabla.'],
    ['¿Qué sabe el servidor sobre la red de la casa?', 'Ve una sola dirección con dos puertos. No sabe cuántos equipos hay.'],
    ['En el último paso, ¿por qué se descarta el paquete?', 'Porque nadie lo pidió desde adentro. No hay una fila para ese puerto, y el router no tiene cómo adivinar el destinatario.'],
  ];
}
