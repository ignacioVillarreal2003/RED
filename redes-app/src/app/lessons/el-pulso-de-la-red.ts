import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { PULSO } from '../viz/m17';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-el-pulso-de-la-red', imports: [KIT, VizPlayer, Tries], templateUrl: './el-pulso-de-la-red.html' })
export class Page {
  viz = PULSO;
  tries: [string, string][] = [
    ['Compara «Wi-Fi débil» con «Enlace del proveedor defectuoso». Los dos pierden. ¿Cómo los distingues?', 'Con la gráfica del router. Si ya pierde ahí, el problema está dentro de la casa.'],
    ['Compara «Subida saturada» con «Servidor lejano». Los dos son lentos.', 'El lejano es parejo y su mínimo es alto. El saturado varía mucho: el tiempo depende de cuánta cola haya en ese momento.'],
    ['Pide un caso misterioso y decide antes de mostrar la respuesta.', 'Mira en este orden: pérdidas al router, pérdidas a Internet, tiempo mínimo y variación.'],
  ];
}
