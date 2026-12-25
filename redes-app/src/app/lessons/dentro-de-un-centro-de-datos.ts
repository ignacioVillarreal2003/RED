import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { CENTRO } from '../viz/m02';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-dentro-de-un-centro-de-datos', imports: [KIT, VizPlayer, Tries], templateUrl: './dentro-de-un-centro-de-datos.html' })
export class Page {
  viz = CENTRO;
  tries: [string, string][] = [
    ['Corta la red eléctrica. ¿Se apagan los servidores?', 'No. Las baterías toman la carga en el acto, y unos segundos después lo hace el generador. Mira cómo cambia el dato de energía.'],
    ['Quita también el generador y espera. ¿Cuánto dura?', 'Cinco minutos de la sala, unos treinta segundos aquí. Alcanza para arrancar un generador o para apagar todo en orden, no para seguir trabajando.'],
    ['Restablece todo y apaga solo la refrigeración.', 'Los equipos tienen energía, pero la temperatura sube hasta que se apagan solos. El frío es tan crítico como la electricidad.'],
    ['Corta las dos fibras. ¿El centro está caído?', 'Por dentro no, y para el usuario sí. La disponibilidad se mide desde afuera.'],
  ];
}
