import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { MATRIZ } from '../viz/m07';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-la-matriz-de-un-switch', imports: [KIT, VizPlayer, Tries], templateUrl: './la-matriz-de-un-switch.html' })
export class Page {
  viz = MATRIZ;
  tries: [string, string][] = [
    ['Con el tráfico repartido, sube hasta el 95 %. ¿Se pierden tramas?', 'Pocas. Las colas absorben casi todos los momentos en que dos eligen la misma salida.'],
    ['Envía casi todo al puerto 1.', 'Desde un tercio de tráfico por entrada, tres puertos ya suman más de lo que uno puede sacar. La cola se llena y empieza a descartar.'],
    ['Agranda la cola. ¿Lo resuelve?', 'Solo lo demora. Si entra más de lo que sale de forma sostenida, cualquier cola se llena. Hace falta una salida más rápida.'],
  ];
}
