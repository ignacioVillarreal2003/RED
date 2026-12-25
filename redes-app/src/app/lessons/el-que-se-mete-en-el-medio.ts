import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { ENGANO } from '../viz/m13';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-el-que-se-mete-en-el-medio', imports: [KIT, VizPlayer, Tries], templateUrl: './el-que-se-mete-en-el-medio.html' })
export class Page {
  viz = ENGANO;
  tries: [string, string][] = [
    ['Activa y desactiva los avisos falsos. ¿Qué cambia en las tablas?', 'La MAC del router pasa de RR a XX, y la de la víctima, de VV a XX. El tráfico obedece a la tabla.'],
    ['Pon una entrada fija solo en la víctima.', 'Protege la mitad del camino. El router sigue engañado y las respuestas aún pasan por el atacante.'],
    ['Compara HTTPS con la revisión del switch.', 'HTTPS no evita el desvío, pero lo vuelve inútil: el contenido no se puede leer. La revisión del switch corta el engaño de raíz. Conviene tener las dos.'],
  ];
}
