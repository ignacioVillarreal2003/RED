import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { DESVIO } from '../viz/m203';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-corte-desvio', imports: [KIT, VizPlayer, Tries], templateUrl: './el-corte-y-el-desvio.html' })
export class Page {
  viz = DESVIO;
  tries: [string, string][] = [
    ['Con rutas estáticas, corta el enlace y espera.', 'Los perdidos suben sin parar. A no tiene cómo saberlo: el problema está en B, y las rutas estáticas de A no se enteran de lo que pasa en otros routers.'],
    ['Pasa a OSPF y repite el corte, con la interfaz de B apagada.', 'Se pierden unos pocos: los que ya iban por ese enlace y los que llegaron antes del aviso. B nota la caída en el acto y se lo cuenta a todos. Los que estaban en B incluso vuelven hacia A y dan el rodeo.'],
    ['Con OSPF, elige la falla en la que ninguna interfaz se apaga. Calcula antes cuántos se van a perder.', 'Alrededor de cuarenta, uno por segundo. Es lo que espera B antes de dar a E por perdido. En una llamada, son cuarenta segundos de silencio.'],
    ['Agrega BFD y repite la misma falla. Después, repara el enlace.', 'Vuelve a perderse solo un puñado. Al reparar, la red tarda unos segundos en regresar al camino corto, y en ese lapso no se pierde nada: el largo sigue funcionando.'],
  ];
}
