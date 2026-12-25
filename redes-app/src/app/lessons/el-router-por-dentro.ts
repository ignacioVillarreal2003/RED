import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { ROUTER } from '../viz/m04';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-el-router-por-dentro', imports: [KIT, VizPlayer, Tries], templateUrl: './el-router-por-dentro.html' })
export class Page {
  viz = ROUTER;
  tries: [string, string][] = [
    ['Compara «del cable a Internet» con «entre dos equipos por cable». ¿Qué pieza deja de trabajar?', 'El procesador. Dentro de la misma red alcanza con el chip de switch, que trabaja solo y a toda velocidad.'],
    ['Sigue el recorrido entre dos equipos por Wi-Fi.', 'Pasa dos veces por la radio. El mismo aire lleva los datos de ida y de vuelta, y la velocidad se reduce más o menos a la mitad.'],
    ['Busca qué pieza guarda la configuración cuando se corta la luz.', 'La memoria flash. La RAM se borra, y con ella la tabla de conexiones.'],
  ];
}
