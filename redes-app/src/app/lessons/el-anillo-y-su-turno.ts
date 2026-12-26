import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { ANILLO } from '../viz/m202';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-anillo-turno', imports: [KIT, VizPlayer, Tries], templateUrl: './el-anillo-y-su-turno.html' })
export class Page {
  viz = ANILLO;
  tries: [string, string][] = [
    ['Pon la carga en 10 % y compara la espera promedio de los dos métodos. Acelera para medir antes.', 'Compitiendo se espera menos: casi siempre el medio está libre. Con token hay que aguardar a que dé la vuelta, aunque nadie más tenga nada para enviar.'],
    ['Sube la carga a 100 % con token.', 'Cuando la medición se estabiliza, el medio se aprovecha cerca del 90 %. El token encuentra trabajo en cada parada, y pasarlo cuesta poco frente a lo que dura una trama.'],
    ['Con la misma carga, pasa a competir. Fíjate en la peor espera.', 'Al cabo de un rato, el aprovechamiento queda más abajo, porque hay choques y sorteos. Lo más notorio es la peor espera: alguien con mala suerte queda muy atrás, mientras otras estaciones envían varias tramas. El promedio engaña: puede ser menor que con token, porque las que acaban de transmitir tienen ventaja en el sorteo siguiente.'],
    ['Con token y 120 % de carga, cambia de 4 a 12 estaciones.', 'La espera crece con la cantidad de estaciones, y nunca es infinita: a cada una le llega el turno después de que pasan todas las demás. Es lo que significa determinista.'],
  ];
}
