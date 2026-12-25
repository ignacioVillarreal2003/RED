import { Component } from '@angular/core';
import { KIT, NetLink, NetNode, NetStep } from '../ui/kit';

@Component({ selector: 'page-metodo', imports: [KIT], templateUrl: './metodo-de-diagnostico.html' })
export class Page {
  nodes: NetNode[] = [
    { id: 'pc', icon: 'pc', label: 'Equipo', x: 6, y: 50 }, { id: 'sw', icon: 'switch', label: 'Switch', x: 23, y: 50 }, { id: 'gw', icon: 'router', label: 'Router', x: 41, y: 50 },
    { id: 'isp', icon: 'isp', label: 'ISP', x: 59, y: 50 }, { id: 'net', icon: 'cloud', label: 'Internet', x: 77, y: 50 }, { id: 'srv', icon: 'server', label: 'Servidor', x: 94, y: 50 },
  ];
  links: NetLink[] = [{ a: 'pc', b: 'sw' }, { a: 'sw', b: 'gw' }, { a: 'gw', b: 'isp', kind: 'wan' }, { a: 'isp', b: 'net', kind: 'fibra' }, { a: 'net', b: 'srv' }];
  steps: NetStep[] = [
    { at: 'gw', title: 'Primera prueba, al medio', text: 'Ping al router: contesta. Equipo, cable y switch quedan descartados con una sola prueba.' },
    { at: 'net', title: 'Segunda prueba, más allá', text: 'Ping a una dirección de Internet: falla. El problema está entre el router y esa dirección.' },
    { at: 'isp', title: 'Tercera prueba, entre las dos', text: 'tracert llega al primer equipo del proveedor y no pasa de ahí. Quedó localizado en tres pasos.' },
  ];
  mtr = `$ mtr -rwc 100 203.0.113.80
HOST                         Loss%   Snt   Last   Avg  Best  Wrst StDev
1. 192.168.1.1                0.0%   100    0.9   1.0   0.7   2.4   0.2
2. 198.51.100.1               0.0%   100    9.1   9.4   8.2  14.0   0.9
3. 198.51.100.45             60.0%   100   12.0  12.3  11.1  19.8   1.4
4. 192.0.2.17                 0.0%   100   13.2  13.5  12.4  20.1   1.2
5. 203.0.113.80               0.0%   100   14.8  15.0  13.9  21.7   1.3`;
}
