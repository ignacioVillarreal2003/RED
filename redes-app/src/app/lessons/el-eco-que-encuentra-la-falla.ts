import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { ECO } from '../viz/m06';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-el-eco-que-encuentra-la-falla', imports: [KIT, VizPlayer, Tries], templateUrl: './el-eco-que-encuentra-la-falla.html' })
export class Page {
  viz = ECO;
  tries: [string, string][] = [
    ['Compara un corte con un cortocircuito. ¿En qué se diferencia el eco?', 'En el corte vuelve hacia arriba y en el corto, hacia abajo. La forma dice qué pasó y el tiempo dice dónde.'],
    ['Elige el empalme malo. ¿Por qué hay dos ecos?', 'El primero viene del empalme. El segundo, del final del cable, a 100 metros, adonde llegó el resto del pulso.'],
    ['Pulsa «Falla sorpresa» y encuéntrala.', 'Pon el cursor en el centro del eco. La distancia calculada ya tiene en cuenta que el pulso fue y volvió.'],
  ];
}
