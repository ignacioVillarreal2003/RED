import { Component } from '@angular/core';
import { KIT, NetNode, NetLink, NetStep, NetZone } from '../ui/kit';
import { IfaceLab } from '../labs/iface-lab';
import { RelayLab } from '../labs/relay-lab';

@Component({ selector: 'page-routers-como-puertas-de-enlace', imports: [KIT, IfaceLab, RelayLab], templateUrl: './routers-como-puertas-de-enlace.html' })
export class Page {
  zones: NetZone[] = [{ label: '192.168.1.0/24', x: 1, y: 2, w: 42, h: 45 }, { label: '192.168.2.0/24', x: 1, y: 53, w: 42, h: 45 }];
  nodes: NetNode[] = [
    { id: 'a', icon: 'pc', label: 'Administración', x: 11, y: 26, info: 'Dirección 192.168.1.15. Puerta de enlace: 192.168.1.1.' },
    { id: 's1', icon: 'switch', label: 'Switch 1', x: 34, y: 26, info: 'Une los equipos de Administración. No separa redes.' },
    { id: 'c', icon: 'pc', label: 'Contabilidad', x: 11, y: 76, info: 'Dirección 192.168.2.20. Puerta de enlace: 192.168.2.1.' },
    { id: 's2', icon: 'switch', label: 'Switch 2', x: 34, y: 76, info: 'Une los equipos de Contabilidad.' },
    { id: 'r', icon: 'router', label: 'Router', x: 62, y: 51, info: 'Tiene tres interfaces: 192.168.1.1, 192.168.2.1 y la que va hacia Internet.' },
    { id: 'i', icon: 'server', label: 'Servidor', x: 91, y: 51, info: 'Está en Internet. Los dos departamentos lo consultan.' },
  ];
  links: NetLink[] = [{ a: 'a', b: 's1' }, { a: 's1', b: 'r' }, { a: 'c', b: 's2' }, { a: 's2', b: 'r' }, { a: 'r', b: 'i', kind: 'wan' }];
  steps: NetStep[] = [
    { at: 'a', title: 'Sale de Administración', text: 'El servidor no está en 192.168.1.0/24. El mensaje debe ir a la puerta de enlace.' },
    { at: 's1', title: 'Pasa por el switch', text: 'El switch lo entrega según la dirección MAC. No mira la IP.' },
    { at: 'r', title: 'Entra por 192.168.1.1', text: 'Es la interfaz de esta red, y por eso es la puerta de enlace de Administración.' },
    { at: 'i', title: 'Llega al servidor', text: 'El router lo reenvió por la interfaz de Internet.' },
  ];
}
