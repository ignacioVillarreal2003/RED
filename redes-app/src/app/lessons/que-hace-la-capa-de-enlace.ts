import { Component } from '@angular/core';
import { KIT, Part } from '../ui/kit';

@Component({ selector: 'page-enlace-datos', imports: [KIT], templateUrl: './que-hace-la-capa-de-enlace.html' })
export class Page {
  trama: Part[] = [
    { t: "Encabezado", n: "14 bytes", w: 14, c: 1, d: "Direcciones MAC de destino y de origen, y el tipo de contenido. Lo escribe esta capa y lo lee el próximo equipo." },
    { t: "Paquete", n: "46 a 1500 bytes", w: 40, c: 2, d: "Lo que entregó la capa de red. La capa de enlace lo transporta sin abrirlo." },
    { t: "Cola", n: "4 bytes", w: 9, c: 3, d: "El FCS. Permite saber si algún bit cambió en el camino." },
  ];
}
