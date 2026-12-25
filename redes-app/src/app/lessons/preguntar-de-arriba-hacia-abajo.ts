import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { ARBOL } from '../viz/m16';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-preguntar-de-arriba-hacia-abajo', imports: [KIT, VizPlayer, Tries], templateUrl: './preguntar-de-arriba-hacia-abajo.html' })
export class Page {
  viz = ARBOL;
  tries: [string, string][] = [
    ['¿Cuántas preguntas hace tu equipo y cuántas el servidor recursivo?', 'Una y tres. El recursivo hace todo el recorrido y tú solo esperas el resultado.'],
    ['¿Qué contesta la raíz?', 'No da la dirección: indica quién se ocupa de .com. Las respuestas de los dos primeros niveles son indicaciones.'],
    ['Compara el último paso con el primero.', 'La segunda vez no hay recorrido. Con tantos usuarios preguntando lo mismo, casi todo se contesta de memoria.'],
  ];
}
