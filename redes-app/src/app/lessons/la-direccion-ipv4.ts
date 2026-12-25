import { Component } from '@angular/core';
import { KIT, NetLink, NetNode } from '../ui/kit';
import { TripLab } from '../labs/trip-lab';

@Component({ selector: 'page-ipv4', imports: [KIT, TripLab], templateUrl: './la-direccion-ipv4.html' })
export class Page {
  nodes: NetNode[] = [
    { id: 'pc', icon: 'pc', label: 'Escritorio', x: 8, y: 14, info: '192.168.0.10. Una interfaz, una dirección.' },
    { id: 'imp', icon: 'printer', label: 'Impresora', x: 8, y: 50, info: '192.168.0.20. También es un host: recibe trabajos por la red.' },
    { id: 'tel', icon: 'ipphone', label: 'Teléfono IP', x: 8, y: 86, info: '192.168.0.30. Envía la voz en paquetes, así que necesita una dirección.' },
    { id: 'sw', icon: 'switch', label: 'Switch', x: 35, y: 50, info: 'No necesita una dirección IP para mover tramas. Si se quiere administrar a distancia, se le asigna una.' },
    { id: 'srv', icon: 'server', label: 'Servidor', x: 58, y: 86, info: 'Tiene dos tarjetas de red: 192.168.0.5 hacia esta red y 192.168.9.5 hacia la de respaldos. Son dos direcciones para un solo equipo.' },
    { id: 'r', icon: 'router', label: 'Router', x: 66, y: 34, info: '192.168.0.1 del lado interno y 203.0.113.7 del lado de Internet. Tiene una dirección por cada red que conecta.' },
    { id: 'net', icon: 'cloud', label: 'Internet', x: 93, y: 34, info: 'El resto del mundo solo ve la 203.0.113.7.' },
  ];
  links: NetLink[] = [{ a: 'pc', b: 'sw' }, { a: 'imp', b: 'sw' }, { a: 'tel', b: 'sw' }, { a: 'sw', b: 'srv' }, { a: 'sw', b: 'r' }, { a: 'r', b: 'net', kind: 'wan' }];
}
