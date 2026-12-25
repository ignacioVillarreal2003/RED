import { Component } from '@angular/core';
import { KIT, Part } from '../ui/kit';
import { ArpLab } from '../labs/arp-lab';
import { CacheLab } from '../labs/cache-lab';

@Component({ selector: 'page-como-funciona-arp', imports: [KIT, ArpLab, CacheLab], templateUrl: './como-funciona-arp.html' })
export class Page {
  parts: Part[] = [
    { t: 'Operación: 1', n: 'Operación', d: 'El 1 indica una solicitud. En la respuesta sería un 2.' },
    { t: '11-11-11', n: 'MAC de quien pregunta', d: 'H1 la incluye para que puedan contestarle directamente.' },
    { t: '192.168.1.5', n: 'IPv4 de quien pregunta', d: 'El destinatario suele aprovechar el dato y anotar también a H1 en su propia tabla.' },
    { t: '00-00-00', n: 'MAC buscada', d: 'Va en cero: es justamente lo que H1 no sabe.' },
    { t: '192.168.1.7', n: 'IPv4 buscada', d: 'Cada equipo la compara con la suya para saber si debe responder.' },
  ];
  code = 'C:\\> arp -a\n\nInterfaz: 192.168.1.5 --- 0x8\n  Dirección de Internet   Dirección física      Tipo\n  192.168.1.1             00-00-5e-00-53-f1     dinámico\n  192.168.1.7             00-00-5e-00-53-44     dinámico\n  192.168.1.255           ff-ff-ff-ff-ff-ff     estático';
}
