import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { PICO } from '../viz/m02';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-la-hora-pico-del-barrio', imports: [KIT, VizPlayer, Tries], templateUrl: './la-hora-pico-del-barrio.html' })
export class Page {
  viz = PICO;
  tries: [string, string][] = [
    ['Lleva la hora a las 4 de la mañana y después a las 21.', 'De madrugada, las pocas casas activas tienen toda su velocidad. A las 21 se reparten el nodo y cada una recibe una parte.'],
    ['En hora pico, sube la velocidad contratada a 1000 Mbps. ¿Mejora?', 'No. El límite está en el nodo compartido, no en el plan. Solo cambiaría si casi nadie más estuviera conectado.'],
    ['Deja el plan y cambia el nodo a fibra.', 'La misma cuadra deja de notar la hora pico. Por eso importa la tecnología del último tramo, y no solo el número del folleto.'],
  ];
}
