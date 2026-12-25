import { Component } from '@angular/core';
import { KIT, NetLink, NetNode, NetStep, NetZone } from '../ui/kit';
import { PortsLab } from '../labs/ports-lab';
import { SubnetLab } from '../labs/subnet-lab';
import { PlaceLab } from '../labs/place-lab';

@Component({ selector: 'page-casa', imports: [KIT, PortsLab, SubnetLab, PlaceLab], templateUrl: './componentes-red-domestica.html' })
export class Page {
  zones: NetZone[] = [{ label: 'Red local', x: 1, y: 3, w: 66, h: 94 }, { label: 'Red del proveedor', x: 71, y: 3, w: 28, h: 94 }];
  nodes: NetNode[] = [
    { id: 't', icon: 'phone', label: 'Teléfono', x: 9, y: 30, info: 'Equipo inalámbrico. Está en la misma red local que la PC.' },
    { id: 'p', icon: 'pc', label: 'PC', x: 9, y: 75, info: 'Equipo cableado, conectado a un puerto LAN.' },
    { id: 'a', icon: 'ap', label: 'AP', x: 31, y: 30, info: 'La parte inalámbrica de la caja. Convierte las ondas de radio en datos para el switch.' },
    { id: 's', icon: 'switch', label: 'Switch', x: 31, y: 75, info: 'Los cuatro puertos LAN. Entrega los mensajes entre equipos de la casa sin pasar por Internet.' },
    { id: 'r', icon: 'router', label: 'Router', x: 56, y: 52, info: 'La parte que da nombre a la caja. Une la red local con la del proveedor.' },
    { id: 'm', icon: 'modem', label: 'Módem', x: 77, y: 52, info: 'Convierte la señal del proveedor. Puede ser un aparato aparte o estar integrado.' },
    { id: 'i', icon: 'isp', label: 'ISP', x: 93, y: 52, info: 'El proveedor de servicios de Internet.' },
  ];
  links: NetLink[] = [{ a: 't', b: 'a', kind: 'wifi' }, { a: 'p', b: 's' }, { a: 'a', b: 's' }, { a: 's', b: 'r' }, { a: 'r', b: 'm' }, { a: 'm', b: 'i', kind: 'wan' }];
  local: NetStep[] = [
    { at: 't', title: 'Imprimir o compartir un archivo', text: 'El teléfono envía un archivo a la PC. Los dos están en la misma red local.' },
    { at: 'a', title: 'Punto de acceso', text: 'Recibe las ondas de radio y pasa los datos al switch, dentro de la misma caja.' },
    { at: 's', title: 'Switch', text: 'Reconoce que el destino es la PC y sabe en qué puerto está. No necesita al router.' },
    { at: 'p', title: 'Entrega local', text: 'El archivo llegó sin salir de la casa. Funcionaría igual aunque Internet estuviera cortado.' },
    { at: 's', title: 'Ahora, una página web', text: 'La PC pide una página. El destino no está en la casa, así que el switch entrega la solicitud al router.' },
    { at: 'r', title: 'Router', text: 'Cruza la frontera entre las dos redes y reenvía la solicitud hacia el proveedor.' },
    { at: 'm', title: 'Módem', text: 'Adapta la señal al cable coaxial, la línea telefónica o la fibra.' },
    { at: 'i', title: 'Hacia Internet', text: 'Desde aquí se encarga el proveedor. La respuesta volverá por el mismo camino, en sentido contrario.' },
  ];
}
