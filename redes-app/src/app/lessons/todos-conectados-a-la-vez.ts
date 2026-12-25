import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { NOCHE } from '../viz/m04';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-todos-conectados-a-la-vez', imports: [KIT, VizPlayer, Tries], templateUrl: './todos-conectados-a-la-vez.html' })
export class Page {
  viz = NOCHE;
  tries: [string, string][] = [
    ['Desactiva la copia y vuelve a activarla.', 'Sin la copia, el juego sale enseguida. Con ella, cada paquete espera detrás de decenas que no le importan.'],
    ['Achica la cola a 40 paquetes. ¿Mejora el juego?', 'Sí, porque hay menos gente adelante. Un router con mucha memoria suena mejor en la caja y funciona peor aquí.'],
    ['Vuelve a la cola grande y activa las colas separadas.', 'El retraso casi desaparece y la copia sigue usando toda la subida. Se arregla el orden, no la velocidad.'],
  ];
}
