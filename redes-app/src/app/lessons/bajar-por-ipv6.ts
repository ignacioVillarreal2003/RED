import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { ESCALERA } from '../viz/m10';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-bajar-por-ipv6', imports: [KIT, VizPlayer, Tries], templateUrl: './bajar-por-ipv6.html' })
export class Page {
  viz = ESCALERA;
  tries: [string, string][] = [
    ['Baja hasta el peldaño 8. ¿Cuántas direcciones quedan todavía?', '2 elevado a 96, y eso es lo que recibe un solo proveedor. Todo IPv4 cabe en los últimos ocho peldaños.'],
    ['Avanza del 12 al 16. ¿Cuántas redes puede crear quien recibe un /48?', 'Cuatro dígitos libres dan 65 536 redes. Ya no se cuentan equipos: se cuentan redes.'],
    ['Compara cuántos peldaños quedan después del 16.', 'La mitad de la dirección es solo para elegir un equipo dentro de la red. Se desperdicia a propósito, a cambio de que cada equipo pueda elegir su número sin pedir permiso.'],
  ];
}
