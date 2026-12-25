import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { TORMENTA } from '../viz/m07';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-la-tormenta-de-difusion', imports: [KIT, VizPlayer, Tries], templateUrl: './la-tormenta-de-difusion.html' })
export class Page {
  viz = TORMENTA;
  tries: [string, string][] = [
    ['En el triángulo, envía una sola difusión. ¿Cuántas copias quedan dando vueltas?', 'Dos, una en cada sentido, para siempre. Cada difusión nueva suma otras dos, y una red normal envía varias por segundo.'],
    ['Repite con cuatro switches unidos todos con todos.', 'Ahora se multiplica: en cada salto, cada copia se convierte en dos. En pocos segundos no queda lugar para nada más.'],
    ['Activa STP, envía una difusión y corta el enlace 1–2.', 'Con STP cada switch recibe una sola copia. Al cortar un enlace activo, uno de los que esperaban toma su lugar.'],
  ];
}
