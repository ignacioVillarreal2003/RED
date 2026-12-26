import { Component } from '@angular/core';
import { KIT, NetLink, NetNode, NetStep } from '../ui/kit';
import { ToSignalLab } from '../labs/to-signal-lab';

@Component({ selector: 'page-capa-fisica', imports: [KIT, ToSignalLab], templateUrl: './proposito-de-la-capa-fisica.html' })
export class Page {
  nodes: NetNode[] = [
    { id: 'pc', icon: 'pc', label: 'PC de Halimah', x: 10, y: 22 }, { id: 'imp', icon: 'printer', label: 'Impresora', x: 10, y: 78 }, { id: 'tab', icon: 'tablet', label: 'Tableta', x: 34, y: 86 },
    { id: 'sw', icon: 'switch', label: 'Switch', x: 38, y: 30 }, { id: 'ap', icon: 'ap', label: 'Punto de acceso', x: 60, y: 72 }, { id: 'r', icon: 'router', label: 'Router', x: 66, y: 24 }, { id: 'net', icon: 'cloud', label: 'Sucursales', x: 92, y: 24 },
  ];
  links: NetLink[] = [{ a: 'pc', b: 'sw' }, { a: 'imp', b: 'sw' }, { a: 'tab', b: 'ap', kind: 'wifi' }, { a: 'ap', b: 'sw' }, { a: 'sw', b: 'r' }, { a: 'r', b: 'net', kind: 'fibra' }];
  steps: NetStep[] = [
    { at: 'tab', title: 'Radio', text: 'La tableta solo tiene una placa inalámbrica. Convierte la trama en ondas de radio.' },
    { at: 'ap', title: 'De radio a cobre', text: 'El punto de acceso mide las ondas, recupera los bits y los vuelve a enviar como voltaje por su cable.' },
    { at: 'sw', title: 'De cobre a cobre', text: 'El switch lee la señal y genera una nueva, limpia, por el puerto del router.' },
    { at: 'r', title: 'De cobre a fibra', text: 'El router recibe voltaje y emite luz hacia la sucursal. En cada tramo cambió la señal. Los datos son los mismos.' },
    { at: 'net', title: 'Llegada', text: 'El mensaje usó tres medios distintos. Ningún programa tuvo que enterarse.' },
  ];
}
