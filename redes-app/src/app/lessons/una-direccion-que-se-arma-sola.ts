import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { SOLA } from '../viz/m10';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-una-direccion-que-se-arma-sola', imports: [KIT, VizPlayer, Tries], templateUrl: './una-direccion-que-se-arma-sola.html' })
export class Page {
  viz = SOLA;
  tries: [string, string][] = [
    ['¿En qué paso el silencio es una buena respuesta?', 'En el cuarto. Si alguien contestara, la dirección estaría repetida y habría que elegir otra.'],
    ['Compara las dos direcciones. ¿Por qué tiene dos?', 'La local empieza con fe80 y sirve para hablar dentro del enlace, incluso con el router. La global sirve para salir. Un equipo con IPv6 siempre tiene varias.'],
    ['Mira el último paso. ¿Qué cambia al ir a otra red?', 'El prefijo, porque lo anuncia el router. Y también los bits propios, por privacidad.'],
  ];
}
