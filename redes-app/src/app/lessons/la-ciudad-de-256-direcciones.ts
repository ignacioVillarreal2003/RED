import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { CIUDAD } from '../viz/m09';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-la-ciudad-de-256-direcciones', imports: [KIT, VizPlayer, Tries], templateUrl: './la-ciudad-de-256-direcciones.html' })
export class Page {
  viz = CIUDAD;
  tries: [string, string][] = [
    ['Pasa de /24 a /25 y a /26. ¿Cuántos barrios aparecen?', 'Uno, dos y cuatro. Cada bit duplica la cantidad de subredes y reduce a la mitad su tamaño.'],
    ['Con /26, busca en qué bloque cae la dirección 130.', 'En el que empieza en 128 y termina en 191. Los bloques siempre empiezan en múltiplos de su tamaño.'],
    ['Llega hasta /30. ¿Qué parte de la ciudad queda oscura?', 'La mitad. Cada subred de cuatro direcciones gasta dos en red y difusión. Dividir de más desperdicia.'],
  ];
}
