import { Component } from '@angular/core';
import { Bar, KIT, NetLink, NetNode, NetStep } from '../ui/kit';

@Component({ selector: 'page-demora', imports: [KIT], templateUrl: './de-que-esta-hecha-la-demora.html' })
export class Page {
  nodes: NetNode[] = [
    { id: 'pc', icon: 'laptop', label: 'Tu equipo', x: 8, y: 50 }, { id: 'r1', icon: 'router', label: 'Router de casa', x: 32, y: 50 },
    { id: 'r2', icon: 'router', label: 'Router del ISP', x: 62, y: 50 }, { id: 's', icon: 'server', label: 'Servidor', x: 91, y: 50 },
  ];
  links: NetLink[] = [{ a: 'pc', b: 'r1' }, { a: 'r1', b: 'r2', kind: 'wan', label: '20 km' }, { a: 'r2', b: 's', kind: 'fibra', label: '1000 km' }];
  steps: NetStep[] = [
    { at: 'pc', title: 'Transmisión', text: 'La tarjeta tarda en poner todos los bits en el cable. Un paquete de 1500 bytes a 100 Mbps necesita 0.12 ms.' },
    { at: 'r1', title: 'Procesamiento', text: 'El router lee el destino y elige una salida. Son millonésimas de segundo.' },
    { at: 'r1', title: 'Cola', text: 'Si la salida está ocupada, el paquete espera su turno. Es la parte que más varía: puede ser cero o cientos de milisegundos.' },
    { at: 'r2', title: 'Propagación', text: 'La señal recorre el cable. En fibra avanza unos 200 000 km por segundo, y eso no depende de la velocidad contratada.' },
    { at: 's', title: 'Llegada', text: 'Los 1000 km de fibra sumaron 5 ms. La respuesta tiene que hacer el camino de vuelta.' },
  ];
  tx: Bar[] = [{ n: '10 Mbps', v: 1.2, t: '1.2 ms' }, { n: '100 Mbps', v: .12, t: '0.12 ms' }, { n: '1000 Mbps', v: .012, t: '0.012 ms' }];
  dist: Bar[] = [{ n: 'Otra ciudad (300 km)', v: 3, t: '3 ms' }, { n: 'Otro continente (10 000 km)', v: 100, t: '100 ms' }, { n: 'Satélite geoestacionario', v: 480, t: '480 ms' }];
}
