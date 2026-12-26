import { Component } from '@angular/core';
import { KIT, Part } from '../ui/kit';
import { CloudLab } from '../labs/cloud-lab';

@Component({ selector: 'page-punto-punto', imports: [KIT, CloudLab], templateUrl: './enlaces-punto-a-punto.html' })
export class Page {
  ppp: Part[] = [
    { t: "Indicador", n: "0x7E", w: 8, c: 4, d: "Marca dónde empieza la trama. Al final hay otro igual. Si ese valor aparece entre los datos, se lo reemplaza por un código para que no confunda." },
    { t: "Dirección", n: "0xFF", w: 8, c: 1, d: "Siempre vale lo mismo. Quedó por compatibilidad: en un enlace de dos, el destino es el otro." },
    { t: "Control", n: "0x03", w: 8, c: 1, d: "También fijo. Indica una trama sin numerar: PPP no confirma ni reenvía." },
    { t: "Protocolo", n: "2 bytes", w: 12, c: 2, d: "Qué hay adentro: 0x0021 es IPv4, 0x0057 es IPv6 y 0xC021 es un mensaje de negociación del propio enlace." },
    { t: "Datos", n: "hasta 1500 bytes", w: 34, c: 2, d: "El paquete, sin cambios." },
    { t: "FCS", n: "2 o 4 bytes", w: 10, c: 3, d: "La misma idea que en Ethernet: detectar bits cambiados." },
  ];
}
