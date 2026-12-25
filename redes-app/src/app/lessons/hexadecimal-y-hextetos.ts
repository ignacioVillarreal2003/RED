import { Component } from '@angular/core';
import { KIT, Part } from '../ui/kit';
import { HextetLab } from '../labs/hextet-lab';

@Component({ selector: 'page-hexadecimal-y-hextetos', imports: [KIT, HextetLab], templateUrl: './hexadecimal-y-hextetos.html' })
export class Page {
  dir: Part[] = [
    { t: '2001', n: 'Primer hexteto', d: 'Dieciséis bits: 0010 0000 0000 0001. Las direcciones públicas que se reparten hoy empiezan con 2 o con 3.', c: 1 },
    { t: ':0db8', n: 'Segundo hexteto', d: 'Junto con el anterior forma 2001:db8, un bloque reservado para ejemplos. Lo verás en casi todos los manuales.', c: 1 },
    { t: ':000a:0001', n: 'Tercero y cuarto', d: 'Aquí hay ceros a la izquierda que se podrán omitir.', c: 3 },
    { t: ':c012:9aff:fe9a:19ac', n: 'Los cuatro últimos', d: 'Son 64 bits. Lo habitual es que esta mitad identifique al equipo dentro de su red.', c: 2 },
  ];
}
