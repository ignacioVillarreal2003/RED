import { Component } from '@angular/core';
import { KIT, NetNode, NetLink, NetStep } from '../ui/kit';
import { PoolLab } from '../labs/pool-lab';

@Component({ selector: 'page-servidores-dhcp', imports: [KIT, PoolLab], templateUrl: './servidores-dhcp.html' })
export class Page {
  nodes: NetNode[] = [
    { id: 's', icon: 'server', label: 'Servidor DHCP del ISP', x: 14, y: 20, info: 'Está en la red del proveedor. Asigna una dirección a cada cliente.' },
    { id: 'r', icon: 'router', label: 'Router doméstico', x: 48, y: 50, info: 'Cliente hacia el proveedor y servidor hacia la casa.' },
    { id: 'l', icon: 'laptop', label: 'Portátil', x: 86, y: 18, info: 'Cliente DHCP del router.' },
    { id: 't', icon: 'phone', label: 'Teléfono', x: 86, y: 82, info: 'También es cliente del router. No habla con el servidor del proveedor.' },
  ];
  links: NetLink[] = [{ a: 's', b: 'r' }, { a: 'r', b: 'l', kind: 'wifi' }, { a: 'r', b: 't', kind: 'wifi' }];
  steps: NetStep[] = [
    { at: 'r', title: 'El router enciende', text: 'Por el puerto de Internet se comporta como un cliente más: pide una dirección.' },
    { at: 's', title: 'El proveedor le responde', text: 'Le asigna 203.0.113.25, una dirección pública, y le indica su propia puerta de enlace.' },
    { at: 'r', title: 'Cambia de papel', text: 'Hacia adentro es el servidor. Tiene su propio grupo de direcciones privadas para repartir.' },
    { at: 'l', title: 'La portátil se conecta', text: 'Pide una dirección y el router le da 192.168.1.15.' },
    { at: 't', title: 'Llega el teléfono', text: 'Recibe 192.168.1.16. Para el proveedor, en esa casa sigue habiendo un solo equipo: el router.' },
  ];
}
