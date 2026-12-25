import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { CAFE } from '../viz/m11';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-el-cafe-sin-direcciones', imports: [KIT, VizPlayer, Tries], templateUrl: './el-cafe-sin-direcciones.html' })
export class Page {
  viz = CAFE;
  tries: [string, string][] = [
    ['Deja correr los valores iniciales. ¿Cuántas direcciones están en uso de verdad cuando se llena?', 'Entre un tercio y la mitad. El resto espera a que venza un plazo de ocho horas que nadie va a renovar.'],
    ['Cambia el plazo a una hora.', 'Las reservas viejas tardan en vencer, pero las nuevas se liberan rápido y el problema casi desaparece sin agregar una sola dirección.'],
    ['Con una hora de plazo, lleva la estadía a 180 minutos y los clientes a 60.', 'Ahora se llena de verdad. El plazo no ayuda: hay que ampliar el rango.'],
  ];
}
