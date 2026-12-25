import { Component } from '@angular/core';
import { KIT, Part } from '../ui/kit';

@Component({ selector: 'page-vlsm', imports: [KIT], templateUrl: './subredes-a-medida-vlsm.html' })
export class Page {
  blocks: Part[] = [
    { t: 'Ventas /25', n: '192.168.50.0/25', d: 'De la .0 a la .127. Caben 126 equipos y se necesitan 100.', w: 8, c: 1 },
    { t: 'Diseño /26', n: '192.168.50.128/26', d: 'De la .128 a la .191. Caben 62 y se necesitan 50.', w: 4, c: 2 },
    { t: 'Caja /27', n: '192.168.50.192/27', d: 'De la .192 a la .223. Caben 30 y se necesitan 25.', w: 2, c: 3 },
    { t: '/30', n: '192.168.50.224/30', d: 'De la .224 a la .227. Las dos direcciones útiles son para el enlace entre los routers.', w: 1, c: 4 },
    { t: 'Libre', n: 'Espacio libre', d: 'De la .228 a la .255. Quedan 28 direcciones para más adelante.', w: 2, c: 4 },
  ];
  sum = `10.1.0.0    00001010.00000001.000000 00.00000000
10.1.1.0    00001010.00000001.000000 01.00000000
10.1.2.0    00001010.00000001.000000 10.00000000
10.1.3.0    00001010.00000001.000000 11.00000000
            |------- 22 bits ------|`;
}
