import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { OSCILOSCOPIO } from '../viz/m01';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-el-bit-en-el-osciloscopio', imports: [KIT, VizPlayer, Tries], templateUrl: './el-bit-en-el-osciloscopio.html' })
export class Page {
  viz = OSCILOSCOPIO;
  tries: [string, string][] = [
    ['Sube la velocidad hasta el máximo sin tocar el cable. ¿Qué le pasa al ojo?', 'Se achica. Cada bit dura menos de lo que el cable tarda en cambiar de nivel, y la señal no llega arriba ni abajo. Baja además el ancho de banda a 20 MHz y el ojo se cierra: aparecen los errores.'],
    ['Con la velocidad al máximo, lleva el ancho de banda a 200 MHz.', 'El ojo vuelve a abrirse. Eso es lo que se compra con un cable de mejor categoría: la capacidad de cambiar más rápido.'],
    ['Vuelve a 80 Mbps y sube solo el ruido. ¿Los errores aparecen de a poco?', 'No. Durante un buen tramo no pasa nada y después aumentan de golpe. Mientras el ruido no alcance a cruzar la mitad, el bit se lee bien. Es la gran ventaja de lo digital.'],
  ];
}
