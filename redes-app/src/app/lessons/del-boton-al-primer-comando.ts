import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { ARRANQUE } from '../viz/m206';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-boton-comando', imports: [KIT, VizPlayer, Tries], templateUrl: './del-boton-al-primer-comando.html' })
export class Page {
  viz = ARRANQUE;
  tries: [string, string][] = [
    ['Detente en el tercer paso. ¿Qué memoria se está leyendo?', 'La flash. El sistema se copia de allí a la RAM, y la copia de la flash sigue en su lugar.'],
    ['Deja «No se guardó el cambio» y llega al final.', 'La ruta nueva no vuelve. El router arranca bien, sin errores, con la configuración anterior. Por eso cuesta tanto encontrar la causa.'],
    ['Repite con «Se guardó con copy».', 'La ruta aparece en la NVRAM antes del corte y regresa a la RAM en el arranque.'],
    ['¿Qué memorias conservan su contenido en el paso «Se corta la luz»?', 'ROM, flash y NVRAM. Solo la RAM necesita energía para recordar.'],
  ];
}
