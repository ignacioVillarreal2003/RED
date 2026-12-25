import { Component } from '@angular/core';
import { KIT, NetLink, NetNode, NetStep, NetZone, Part } from '../ui/kit';

@Component({ selector: 'page-vlan-stp', imports: [KIT], templateUrl: './vlan-stp-y-duplex.html' })
export class Page {
  zones: NetZone[] = [{ label: 'Planta baja', x: 0, y: 0, w: 47, h: 100 }, { label: 'Primer piso', x: 53, y: 0, w: 47, h: 100 }];
  nodes: NetNode[] = [
    { id: 'v1', icon: 'pc', label: 'Ventas 1', x: 9, y: 27, info: 'VLAN 10. Su puerto es de acceso: no sabe que existen las VLAN.' }, { id: 'c1', icon: 'pc', label: 'Caja 1', x: 9, y: 75, info: 'VLAN 20.' },
    { id: 's1', icon: 'switch', label: 'Switch 1', x: 35, y: 51, info: 'Guarda en qué VLAN está cada puerto y nunca copia una trama de una a otra.' },
    { id: 's2', icon: 'switch', label: 'Switch 2', x: 65, y: 51, info: 'Lee la etiqueta que llega por el enlace troncal, la quita y entrega la trama solo en la VLAN que corresponde.' },
    { id: 'v2', icon: 'pc', label: 'Ventas 2', x: 91, y: 27, info: 'VLAN 10. Está en otro piso y en la misma red que Ventas 1.' }, { id: 'c2', icon: 'pc', label: 'Caja 2', x: 91, y: 75, info: 'VLAN 20.' },
  ];
  links: NetLink[] = [{ a: 'v1', b: 's1', label: 'VLAN 10' }, { a: 'c1', b: 's1', label: 'VLAN 20' }, { a: 's1', b: 's2', kind: 'fibra', label: 'Troncal' }, { a: 's2', b: 'v2', label: 'VLAN 10' }, { a: 's2', b: 'c2', label: 'VLAN 20' }];
  steps: NetStep[] = [
    { at: 'v1', text: 'Envía una difusión. Es una trama común, sin etiqueta.' },
    { at: 's1', text: 'La trama entró por un puerto de la VLAN 10. No se copia hacia Caja 1. Para cruzar al otro switch se le agrega la etiqueta 10.' },
    { at: 's2', text: 'Lee la etiqueta: VLAN 10. La quita y busca los puertos de esa VLAN.' },
    { at: 'v2', text: 'Recibe la trama tal como salió. Caja 2 nunca se entera.' },
  ];
  tag: Part[] = [
    { t: 'Destino 6', n: 'MAC de destino', d: 'Igual que en cualquier trama.', w: 2, c: 1 }, { t: 'Origen 6', n: 'MAC de origen', d: 'Igual que en cualquier trama.', w: 2, c: 1 },
    { t: '802.1Q 4', n: 'Etiqueta', d: 'Cuatro bytes nuevos. Doce de sus bits llevan el número de VLAN, de 1 a 4094, y otros tres indican la prioridad.', w: 2, c: 2 },
    { t: 'Tipo 2', n: 'Tipo', d: 'Qué protocolo viene adentro.', w: 1, c: 3 }, { t: 'Datos', n: 'Datos', d: 'El paquete, sin cambios.', w: 4, c: 3 }, { t: 'FCS 4', n: 'Verificación', d: 'Se vuelve a calcular, porque la trama cambió.', w: 1, c: 4 },
  ];
  tri: NetNode[] = [
    { id: 'a', icon: 'switch', label: 'A (raíz)', x: 50, y: 16, info: 'Tiene el identificador más bajo, así que es la raíz. Todos sus puertos reenvían.' },
    { id: 'b', icon: 'switch', label: 'B', x: 20, y: 78, info: 'Llega a la raíz directamente. Su puerto hacia C queda activo.' },
    { id: 'c', icon: 'switch', label: 'C', x: 80, y: 78, info: 'Tiene dos caminos a la raíz: directo y a través de B. Usa el directo y bloquea su puerto hacia B.' },
  ];
  triLinks: NetLink[] = [{ a: 'a', b: 'b', label: 'activo' }, { a: 'a', b: 'c', label: 'activo' }, { a: 'b', b: 'c', kind: 'wan', label: 'bloqueado, en reserva' }];
}
