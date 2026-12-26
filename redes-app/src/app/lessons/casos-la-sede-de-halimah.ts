import { Component } from '@angular/core';
import { KIT, NetLink, NetNode, NetZone } from '../ui/kit';

@Component({ selector: 'page-casos-sede', imports: [KIT], templateUrl: './casos-la-sede-de-halimah.html' })
export class Page {
  zones: NetZone[] = [{ label: 'Edificio central', x: 2, y: 6, w: 40, h: 88 }, { label: 'Laboratorio, 70 m', x: 60, y: 4, w: 38, h: 28 }, { label: 'Taller, 260 m', x: 60, y: 36, w: 38, h: 28 }, { label: 'Planta, 3.2 km', x: 60, y: 68, w: 38, h: 28 }];
  nodes: NetNode[] = [
    { id: 'c', icon: 'stack', label: 'Switch central', x: 28, y: 50, info: 'Tiene 24 puertos de cobre a 1 Gbps y 4 ranuras SFP+.' }, { id: 'p', icon: 'pc', label: '60 puestos', x: 11, y: 50, info: 'A menos de 80 metros del switch. Tráfico de oficina.' },
    { id: 'l', icon: 'switch', label: 'Switch', x: 79, y: 18, info: 'El laboratorio comparte estructura y tierra eléctrica con el edificio central. Necesita 1 Gbps.' },
    { id: 't', icon: 'switch', label: 'Switch', x: 79, y: 50, info: 'Hay soldadoras y puentes grúa. Necesita 1 Gbps.' }, { id: 'f', icon: 'switch', label: 'Switch', x: 79, y: 82, info: 'Envía imágenes de sensores todo el día. Necesita 10 Gbps.' },
  ];
  links: NetLink[] = [{ a: 'p', b: 'c' }, { a: 'c', b: 'l', label: '?' }, { a: 'c', b: 't', label: '?' }, { a: 'c', b: 'f', label: '?' }];
  tapa = `CABLE 2M  LSZH  OM3 50/125  LC-LC DUPLEX
Módulo del switch central:   SFP-10G-LR   1310 nm   SMF   10 km
Módulo del switch de planta: SFP-10G-LR   1310 nm   SMF   10 km`;
  crc = `S-TALLER# show interfaces GigabitEthernet0/9 | include CRC
08:00   212 input errors, 212 CRC
08:30   214 input errors, 214 CRC
09:00   1690 input errors, 1690 CRC      # arranca el turno
12:15   5521 input errors, 5521 CRC
13:00   5523 input errors, 5523 CRC      # hora de almuerzo`;
}
