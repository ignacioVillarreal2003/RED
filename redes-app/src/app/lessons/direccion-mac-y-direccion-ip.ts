import { Component } from '@angular/core';
import { KIT, Part } from '../ui/kit';
import { PhoneLab } from '../labs/phone-lab';

@Component({ selector: 'page-direccion-mac-y-direccion-ip', imports: [KIT, PhoneLab], templateUrl: './direccion-mac-y-direccion-ip.html' })
export class Page {
  parts: Part[] = [
    { t: '55-55-55', n: 'MAC de destino', d: 'La tarjeta de PC2. Está en la misma red, así que la trama puede ir directamente a ella.' },
    { t: 'aa-aa-aa', n: 'MAC de origen', d: 'La tarjeta de PC1. El switch la usa para aprender en qué puerto está.' },
    { t: '192.168.10.10', n: 'IPv4 de origen', d: 'La dirección de PC1. PC2 la necesita para responder.' },
    { t: '192.168.10.11', n: 'IPv4 de destino', d: 'La dirección de PC2. Es el mismo equipo que indica la MAC de destino.' },
  ];
}
