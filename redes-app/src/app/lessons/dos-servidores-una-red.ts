import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { INTRUSO } from '../viz/m11';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-dos-servidores-una-red', imports: [KIT, VizPlayer, Tries], templateUrl: './dos-servidores-una-red.html' })
export class Page {
  viz = INTRUSO;
  tries: [string, string][] = [
    ['Haz que el servidor legítimo sea más rápido.', 'Gana él y el tráfico va al router. Pero depender de la suerte no es una defensa: alcanza con que un día responda más tarde.'],
    ['Vuelve a hacer más rápido al intruso y sigue los paquetes al final.', 'El cliente navega con normalidad, pero todo pasa primero por el intruso. La puerta de enlace que recibió es la de él.'],
    ['Activa el filtro del switch.', 'La oferta del intruso muere en su puerto. Solo se aceptan ofertas del puerto donde está el servidor verdadero.'],
  ];
}
