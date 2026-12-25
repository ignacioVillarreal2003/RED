import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { PLANETA } from '../viz/m01';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-ver-la-distancia', imports: [KIT, VizPlayer, Tries], templateUrl: './ver-la-distancia.html' })
export class Page {
  viz = PLANETA;
  tries: [string, string][] = [
    ['Compara Buenos Aires–Santiago con Buenos Aires–Tokio. ¿Cuántas veces más tarda?', 'Unas dieciséis veces más. La demora crece en proporción a la distancia, porque la velocidad de la luz en la fibra es siempre la misma.'],
    ['Elige dos ciudades muy lejanas y pasa del cable al satélite bajo. ¿Cuál gana?', 'En distancias largas gana el satélite bajo. En el vacío la luz viaja un 50 % más rápido que en el vidrio, y eso compensa subir y bajar. Entre ciudades vecinas la ventaja desaparece.'],
    ['Pasa al satélite a 36 000 km. Cambia el destino. ¿Qué ocurre con el tiempo?', 'Casi nada: siempre ronda los 480 ms. El viaje hasta el satélite es tan largo que la distancia entre ciudades queda en segundo plano.'],
  ];
}
