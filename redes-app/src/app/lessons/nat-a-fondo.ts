import { Component } from '@angular/core';
import { KIT, NetLink, NetNode } from '../ui/kit';

@Component({ selector: 'page-nat-a-fondo', imports: [KIT], templateUrl: './nat-a-fondo.html' })
export class Page {
  nodes: NetNode[] = [
    { id: 'pc', icon: 'pc', label: 'PC', x: 8, y: 50, info: '192.168.1.10 es su dirección real en la red: inside local. Afuera nadie la ve.' },
    { id: 'r', icon: 'router', label: 'Router con NAT', x: 40, y: 50, info: 'Cambia 192.168.1.10 por 203.0.113.5 al salir, y al revés al volver. La segunda es la inside global: así ven a la PC desde Internet.' },
    { id: 'n', icon: 'cloud', label: 'Internet', x: 68, y: 50, info: 'Solo ve direcciones globales.' },
    { id: 's', icon: 'server', label: 'Servidor', x: 92, y: 50, info: '198.51.100.7 es la outside global. Casi siempre coincide con la outside local, porque a los de afuera no se los traduce.' },
  ];
  links: NetLink[] = [{ a: 'pc', b: 'r', label: 'inside' }, { a: 'r', b: 'n', kind: 'wan', label: 'outside' }, { a: 'n', b: 's' }];
  gw: NetNode[] = [
    { id: 'p', icon: 'pc', label: 'Equipos', x: 8, y: 50, info: 'Todos tienen como puerta de enlace la 10.0.0.1, que no pertenece a ningún router en particular.' },
    { id: 's', icon: 'switch', label: 'Switch', x: 32, y: 50, info: 'Aprende por qué puerto se llega a la MAC virtual. Si cambia el router activo, la vuelve a aprender.' },
    { id: 'a', icon: 'router', label: 'R1 · activo', x: 62, y: 18, info: 'Su dirección propia es 10.0.0.2. Además atiende la 10.0.0.1, la dirección virtual.' },
    { id: 'b', icon: 'router', label: 'R2 · en espera', x: 62, y: 82, info: 'Su dirección propia es 10.0.0.3. Escucha los avisos de R1. Si dejan de llegar, toma la 10.0.0.1.' },
    { id: 'n', icon: 'cloud', label: 'Internet', x: 92, y: 50, info: 'Cada router puede tener su propio proveedor.' },
  ];
  gwLinks: NetLink[] = [{ a: 'p', b: 's' }, { a: 's', b: 'a' }, { a: 's', b: 'b' }, { a: 'a', b: 'n', kind: 'wan' }, { a: 'b', b: 'n', kind: 'wan' }];
}
