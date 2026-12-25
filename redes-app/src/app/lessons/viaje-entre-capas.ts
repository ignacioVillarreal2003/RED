import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { CAPAS } from '../viz/m05';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-viaje-entre-capas', imports: [KIT, VizPlayer, Tries], templateUrl: './viaje-entre-capas.html' })
export class Page {
  viz = CAPAS;
  tries: [string, string][] = [
    ['Cuenta los pisos de cada equipo. ¿Por qué el switch tiene uno solo?', 'Porque para decidir le alcanza con la trama. El router necesita dos: abre la trama y lee la dirección IP.'],
    ['Mira el paso del router. ¿Qué cambia de color?', 'Solo la envoltura de afuera. La trama vale para un tramo y se rehace en cada uno. El paquete IP sigue hasta el final.'],
    ['¿Quién lee el encabezado de transporte?', 'Solo los dos extremos. Para los equipos del medio, los puertos son parte del contenido.'],
  ];
}
