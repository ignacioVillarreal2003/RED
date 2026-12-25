import { Component } from '@angular/core';
import { KIT, NetLink, NetNode, NetZone } from '../ui/kit';

@Component({ selector: 'page-red-robusta', imports: [KIT], templateUrl: './una-red-domestica-robusta.html' })
export class Page {
  zones: NetZone[] = [{ label: 'Principal', x: 44, y: 1, w: 56, h: 30 }, { label: 'Aparatos', x: 44, y: 34, w: 56, h: 30 }, { label: 'Invitados', x: 44, y: 67, w: 56, h: 32 }];
  nodes: NetNode[] = [
    { id: 'n', icon: 'cloud', label: 'Internet', x: 5, y: 48, info: 'Las tres redes salen por aquí.' },
    { id: 'r', icon: 'router', label: 'Router', x: 28, y: 48, info: 'Mantiene separadas las tres redes: todas salen a Internet, y las dos de abajo no pueden iniciar conexiones hacia la principal.' },
    { id: 'l', icon: 'laptop', label: 'Laptop', x: 60, y: 15, info: 'Está en la red principal, con los documentos y las cuentas.' },
    { id: 'p', icon: 'phone', label: 'Teléfono', x: 86, y: 15, info: 'También en la principal. Desde aquí se controlan los aparatos.' },
    { id: 'c', icon: 'camera', label: 'Cámara', x: 60, y: 54, info: 'Un aparato que quizá nunca reciba una actualización. Si alguien lo compromete, no llega a la laptop.' },
    { id: 't', icon: 'tv', label: 'Televisor', x: 86, y: 41, info: 'Usa Internet, pero no necesita ver tus archivos.' },
    { id: 'v', icon: 'phone', label: 'Visita', x: 73, y: 82, info: 'Navega y nada más. La contraseña se cambia sin tocar el resto de la casa.' },
  ];
  links: NetLink[] = [{ a: 'n', b: 'r', kind: 'fibra' }, { a: 'r', b: 'l', kind: 'wifi' }, { a: 'r', b: 'c', kind: 'wifi' }, { a: 'r', b: 'v', kind: 'wifi' }, { a: 'r', b: 'p', kind: 'wifi' }, { a: 'r', b: 't', kind: 'wifi' }];
}
