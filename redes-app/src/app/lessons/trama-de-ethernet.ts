import { Component } from '@angular/core';
import { KIT, Part } from '../ui/kit';
import { EthernetLab } from '../labs/ethernet-lab';
import { FcsLab } from '../labs/fcs-lab';

@Component({ selector: 'page-trama', imports: [KIT, EthernetLab, FcsLab], templateUrl: './trama-de-ethernet.html' })
export class Page {
  hex: Part[] = [
    { t: '00 00 5E 00 53 0D', n: 'MAC de destino', d: 'Seis bytes. Son los primeros, para decidir rápido si la trama interesa.', c: 1 },
    { t: '00 00 5E 00 53 0A', n: 'MAC de origen', d: 'Otros seis bytes. Coinciden al principio con la anterior porque las dos usan un rango reservado para ejemplos.', c: 2 },
    { t: '86 DD', n: 'Tipo', d: 'El valor 0x86DD significa IPv6. Si fuera 08 00, los datos serían un paquete IPv4.', c: 3 },
    { t: '60 02 C4 F1 …', n: 'Datos', d: 'El primer dígito, 6, es la versión de IP. Aquí empieza el paquete, y Ethernet ya no lo interpreta.', c: 4 },
    { t: '9B 41 E7 20', n: 'FCS', d: 'Cuatro bytes de control. Los programas de captura casi nunca los muestran, porque la tarjeta los comprueba y los quita.', c: 1 },
  ];
}
