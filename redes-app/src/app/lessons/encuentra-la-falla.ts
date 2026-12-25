import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { DETECTIVE } from '../viz/m17';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-encuentra-la-falla', imports: [KIT, VizPlayer, Tries], templateUrl: './encuentra-la-falla.html' })
export class Page {
  viz = DETECTIVE;
  tries: [string, string][] = [
    ['Resuelve un caso en el menor número de pruebas. ¿Con cuál empiezas?', 'Con el ping a una IP pública. Si responde, el cable, el router y el proveedor están bien, y solo quedan el DNS y el sitio. Si no responde, el problema está en los tres primeros.'],
    ['¿Para qué sirve el ping a uno mismo?', 'Comprueba que el sistema de red del equipo funciona. No dice nada del cable: responde aunque esté desconectado.'],
    ['¿Cómo distingues un cable roto de un router caído?', 'El ping no alcanza: en los dos casos el router calla. La luz del puerto sí los separa, porque se apaga cuando no hay cable.'],
  ];
}
