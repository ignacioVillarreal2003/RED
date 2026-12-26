import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { MITADES } from '../viz/m207';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-por-mitades', imports: [KIT, VizPlayer, Tries], templateUrl: './buscar-por-mitades.html' })
export class Page {
  viz = MITADES;
  tries: [string, string][] = [
    ['Pon la falla en el tramo 1.', 'Gana la búsqueda desde la PC, con una sola prueba. Por eso conviene mirar primero el cable: es barato, y muchas fallas están ahí.'],
    ['Ahora en el 16.', 'Desde la PC hacen falta 15. Desde el servidor, una. Por la mitad, cuatro, como siempre.'],
    ['¿En qué tramo empatan las dos búsquedas de a uno?', 'En ninguno exactamente, pero el 8 y el 9 son los más parejos: 8 pruebas contra 9, y 9 contra 8.'],
    ['Esconde la falla al azar varias veces y suma las pruebas.', 'De a uno, el promedio ronda las 8. Por la mitad es 4.'],
  ];
}
