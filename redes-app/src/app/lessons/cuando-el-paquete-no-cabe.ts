import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { MTU } from '../viz/m08';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-cuando-el-paquete-no-cabe', imports: [KIT, VizPlayer, Tries], templateUrl: './cuando-el-paquete-no-cabe.html' })
export class Page {
  viz = MTU;
  tries: [string, string][] = [
    ['Con los valores iniciales, cuenta los fragmentos. ¿Por qué no miden todos lo mismo?', 'El enlace 2 parte el paquete, y el 3 vuelve a partir esas partes. La segunda división parte de tamaños que ya eran desiguales.'],
    ['Pon los dos máximos en 1500.', 'Pasa entero. Un solo encabezado y un solo riesgo de pérdida.'],
    ['Vuelve a bajar uno y prohíbe fragmentar.', 'El router descarta el paquete y le dice al origen qué tamaño acepta. El origen reenvía más chico. Así se descubre el máximo de todo el camino.'],
  ];
}
