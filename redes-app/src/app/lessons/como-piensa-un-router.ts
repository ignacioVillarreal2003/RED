import { Component } from '@angular/core';
import { KIT, NetLink, NetNode, NetStep } from '../ui/kit';

@Component({ selector: 'page-como-piensa', imports: [KIT], templateUrl: './como-piensa-un-router.html' })
export class Page {
  nodes: NetNode[] = [
    { id: 'p', icon: 'pc', label: 'PC', x: 8, y: 50 }, { id: 'a', icon: 'router', label: 'R1', x: 36, y: 50 }, { id: 'b', icon: 'router', label: 'R2', x: 66, y: 50 }, { id: 'n', icon: 'cloud', label: '10.9.0.0 (no existe)', x: 92, y: 50 },
  ];
  links: NetLink[] = [{ a: 'p', b: 'a' }, { a: 'a', b: 'b' }, { a: 'b', b: 'n', kind: 'wan' }];
  steps: NetStep[] = [
    { at: 'p', title: 'TTL 64', text: 'La PC envía un paquete a 10.9.0.5, una red que ya no existe.' },
    { at: 'a', title: 'TTL 63', text: 'R1 no la conoce. Su ruta predeterminada apunta a R2.' },
    { at: 'b', title: 'TTL 62', text: 'R2 tampoco la conoce. Su ruta predeterminada apunta a R1.' },
    { at: 'a', title: 'TTL 61', text: 'Otra vez R1, que vuelve a enviarlo a R2. Es un bucle.' },
    { at: 'b', title: 'TTL … 1', text: 'Va y viene más de sesenta veces en una fracción de segundo.' },
    { at: 'a', title: 'TTL 0', text: 'El router que lo lleva a cero lo descarta y avisa a la PC: «tiempo de vida agotado en tránsito». El daño quedó limitado.' },
  ];
  float = `R1(config)# ip route 0.0.0.0 0.0.0.0 203.0.113.1        # fibra, distancia 1
R1(config)# ip route 0.0.0.0 0.0.0.0 198.51.100.1 200  # celular, distancia 200`;
}
