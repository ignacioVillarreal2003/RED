import { Component } from '@angular/core';
import { KIT, NetLink, NetNode, Bar } from '../ui/kit';
import { IspLab } from '../labs/isp-lab';
import { NatLab } from '../labs/nat-lab';

@Component({ selector: 'page-isp', imports: [KIT, IspLab, NatLab], templateUrl: './conectividad-al-isp.html', styleUrl: './conectividad-al-isp.css' })
export class Page {
  tracert = 'C:\\> tracert tienda.example\n\n  1     1 ms   192.168.0.1\n  2     8 ms   100.64.12.1\n  3    11 ms   198.51.100.14\n  4   118 ms   198.51.100.77\n  5     *      Tiempo de espera agotado.\n  6   121 ms   203.0.113.10';
  acceso: Bar[] = [{ n: 'Dial-up', v: .056, t: '0.056 Mbps' }, { n: 'DSL', v: 30, t: '30 Mbps' }, { n: 'Celular 4G', v: 40, t: '40 Mbps' }, { n: 'Satélite de órbita baja', v: 150, t: '150 Mbps' }, { n: 'Cable', v: 500, t: '500 Mbps' }, { n: 'Fibra', v: 1000, t: '1000 Mbps' }];
  nodes: NetNode[] = [
    { id: 'a', icon: 'laptop', label: 'Portátil', x: 8, y: 18, info: 'Se conecta por Wi-Fi al punto de acceso que incluye el router.' },
    { id: 'b', icon: 'pc', label: 'PC', x: 8, y: 80, info: 'Se conecta por cable a uno de los puertos del switch interno.' },
    { id: 'r', icon: 'router', label: 'Router', x: 36, y: 49, info: 'Reparte direcciones a los equipos, une cable y Wi-Fi y no deja entrar conexiones que nadie pidió desde adentro.' },
    { id: 'm', icon: 'modem', label: 'Módem', x: 62, y: 49, info: 'Traduce entre las señales del proveedor (coaxial, teléfono o fibra) y las de Ethernet.' },
    { id: 'i', icon: 'isp', label: 'ISP', x: 90, y: 49, info: 'Recibe tu tráfico y lo lleva al resto de Internet.' },
  ];
  links: NetLink[] = [{ a: 'a', b: 'r', kind: 'wifi' }, { a: 'b', b: 'r' }, { a: 'r', b: 'm' }, { a: 'm', b: 'i', kind: 'wan' }];
}
