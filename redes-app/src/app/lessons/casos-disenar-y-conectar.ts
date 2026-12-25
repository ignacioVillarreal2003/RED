import { Component } from '@angular/core';
import { KIT, NetLink, NetNode } from '../ui/kit';

@Component({ selector: 'page-casos-disenar', imports: [KIT], templateUrl: './casos-disenar-y-conectar.html' })
export class Page {
  nodes: NetNode[] = [
    { id: 'net', icon: 'cloud', label: 'Internet', x: 6, y: 50, info: 'Llega por fibra, con un módem óptico del proveedor.' },
    { id: 'r', icon: 'router', label: 'Router y firewall', x: 28, y: 50, info: 'Separa la oficina de Internet, reparte direcciones y filtra lo que entra. Es el único camino de salida: un punto único de falla.' },
    { id: 's', icon: 'switch', label: 'Switch de 24', x: 53, y: 50, info: 'Conecta todo lo que va por cable. Doce puertos ocupados y doce libres para crecer. También es un punto único de falla.' },
    { id: 'pc', icon: 'pc', label: '8 computadoras', x: 86, y: 12, info: 'Por cable: no se mueven y trabajan con archivos grandes.' },
    { id: 'nas', icon: 'server', label: 'Servidor de archivos', x: 86, y: 38, info: 'Por cable y con dirección fija, para que todos lo encuentren siempre en el mismo lugar.' },
    { id: 'p', icon: 'printer', label: 'Impresora', x: 86, y: 64, info: 'Por cable. También conviene que su dirección no cambie.' },
    { id: 'ap', icon: 'ap', label: '2 puntos de acceso', x: 86, y: 90, info: 'Uno por sala, conectados por cable al switch. Dan servicio a portátiles, teléfonos y visitas.' },
  ];
  links: NetLink[] = [{ a: 'net', b: 'r', kind: 'fibra' }, { a: 'r', b: 's' }, { a: 's', b: 'pc' }, { a: 's', b: 'nas' }, { a: 's', b: 'p' }, { a: 's', b: 'ap' }];
}
