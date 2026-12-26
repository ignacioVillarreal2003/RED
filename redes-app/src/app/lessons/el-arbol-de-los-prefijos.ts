import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { ARBOL } from '../viz/m203';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-arbol-prefijos', imports: [KIT, VizPlayer, Tries], templateUrl: './el-arbol-de-los-prefijos.html' })
export class Page {
  viz = ARBOL;
  tries: [string, string][] = [
    ['Con el destino 10.50.203.1, cuenta cuántas rutas encuentra en el camino.', 'Son cuatro: /16, /17, /18 y /21. Todas coinciden, y cada una reemplaza a la anterior. Gana la última, que es la más específica.'],
    ['Quita la ruta /21 sin mover el destino.', 'Ahora se detiene antes, en la /18, porque debajo no queda nada. El paquete va a R4. Nadie tuvo que avisar que faltaba una ruta: simplemente ganó la siguiente.'],
    ['Lleva el destino a 10.50.70.1.', 'Encuentra solo la /16. Empieza a bajar hacia la /19, porque comparte los dos primeros bits con ella, y se desvía. Una rama explorada sin éxito no borra lo que ya había anotado.'],
    ['Con ese mismo destino, quita la ruta /16.', 'No queda ninguna coincidencia dentro del árbol y se usa 0.0.0.0/0. Es la raíz de todo: coincide sin haber leído ningún bit.'],
  ];
}
