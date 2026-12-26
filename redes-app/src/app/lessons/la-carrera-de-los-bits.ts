import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { CARRERA } from '../viz/m201';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-carrera-bits', imports: [KIT, VizPlayer, Tries], templateUrl: './la-carrera-de-los-bits.html' })
export class Page {
  viz = CARRERA;
  tries: [string, string][] = [
    ['Con 1 y 2 bits por segundo, mira solo el primer bit de cada carril. ¿Cuál llega antes?', 'Llegan juntos. Los dos salieron a la vez y avanzan a la misma velocidad. El ancho de banda no cambió nada para ellos. La diferencia aparece en el último bit.'],
    ['Pon 10 bits por segundo abajo y alarga el viaje al máximo.', 'El carril rápido termina de enviar enseguida, pero sus bits siguen en camino. El total ya casi no mejora: la mayor parte es viaje. Es lo que pasa en un enlace por satélite.'],
    ['Con el viaje corto, duplica varias veces la velocidad de abajo. ¿El tiempo total baja siempre a la mitad?', 'Al principio, casi. Después cada mejora se nota menos, porque el viaje no se reduce. Ancho de banda y latencia son dos límites separados.'],
  ];
}
