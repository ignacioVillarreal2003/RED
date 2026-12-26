import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { VUELTA } from '../viz/m207';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-respuesta-viaja', imports: [KIT, VizPlayer, Tries], templateUrl: './la-respuesta-tambien-viaja.html' })
export class Page {
  viz = VUELTA;
  tries: [string, string][] = [
    ['Compara «ida» y «vuelta» mirando solo PC1.', 'No hay diferencia: tiempo de espera agotado en los dos casos. Desde un solo extremo no se puede saber.'],
    ['Repite, mirando solo el servidor.', 'En la falla de vuelta, la solicitud llega y el servidor contesta. Una captura allí resuelve la duda.'],
    ['Con la falla en RB, ¿qué mostraría tracert desde PC1?', 'Los routers que sí saben volver contestan. Los que contestan a través de RB, no. El último salto visible puede estar lejos del error.'],
    ['Elige «En ningún lado» y sigue los dos caminos.', 'La ida y la vuelta son distintas, y todo funciona. Se llama enrutamiento asimétrico y es común en Internet.'],
  ];
}
