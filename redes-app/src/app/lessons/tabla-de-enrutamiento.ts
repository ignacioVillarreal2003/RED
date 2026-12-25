import { Component } from '@angular/core';
import { KIT, Part } from '../ui/kit';
import { RtableLab } from '../labs/rtable-lab';
import { DynLab } from '../labs/dyn-lab';

@Component({ selector: 'page-tabla-de-enrutamiento', imports: [KIT, RtableLab, DynLab], templateUrl: './tabla-de-enrutamiento.html' })
export class Page {
  parts: Part[] = [
    { t: 'C', n: 'Tipo', d: 'Indica cómo se conoce la ruta. La C significa que la red está conectada directamente a este router.' },
    { t: '10.0.0.0/8', n: 'Red', d: 'La red de destino y su prefijo. Los primeros 8 bits deben coincidir: sirve para cualquier dirección que empiece con 10.' },
    { t: 'FastEthernet0/0', n: 'Puerto', d: 'La interfaz por la que se envía el paquete. El 0/0 indica su posición en el equipo.' },
  ];
  code = 'R1> show ip route\n\nGateway of last resort is 172.16.1.254 to network 0.0.0.0\n\nC     10.0.0.0/8 is directly connected, FastEthernet0/0\nS     10.50.0.0/16 [1/0] via 172.16.1.253\nC     172.16.0.0/16 is directly connected, FastEthernet0/1\nO     192.168.50.0/24 [110/2] via 172.16.1.253, 00:12:40, FastEthernet0/1\nS*    0.0.0.0/0 [1/0] via 172.16.1.254';
}
