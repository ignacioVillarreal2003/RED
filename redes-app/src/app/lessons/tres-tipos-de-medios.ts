import { Component } from '@angular/core';
import { Bar, KIT, NetLink, NetNode } from '../ui/kit';
import { MediaLab } from '../labs/media-lab';

@Component({ selector: 'page-medios', imports: [KIT, MediaLab], templateUrl: './tres-tipos-de-medios.html' })
export class Page {
  nodes: NetNode[] = [
    { id: 'mon', icon: 'sensor', label: 'Monitores', x: 6, y: 22, info: 'Los 15 a 20 equipos de una habitación se conectan por radio. Con un cable para cada uno, sería imposible mover la cama.' },
    { id: 'tab', icon: 'tablet', label: 'Tableta', x: 6, y: 74, info: 'Kishori la lleva de una habitación a otra. Solo puede ser inalámbrica.' },
    { id: 'ap', icon: 'ap', label: 'Punto de acceso', x: 30, y: 48, info: 'Recibe ondas de radio de un lado y señales eléctricas del otro. Hasta el Wi-Fi termina en un cable.' },
    { id: 'pc', icon: 'pc', label: 'PC de Kishori', x: 52, y: 12, info: 'Tiene el Wi-Fi desactivado y aun así muestra los registros. Detrás del escritorio hay un cable de red.' },
    { id: 'sw', icon: 'switch', label: 'Switch del piso', x: 52, y: 62, info: 'Reúne los cables de cobre de todo el piso.' },
    { id: 'cen', icon: 'switch', label: 'Sala de equipos', x: 76, y: 62, info: 'Está en el sótano, a 180 metros de cable. El cobre no llega con garantías, así que se usa fibra.' },
    { id: 'srv', icon: 'server', label: 'Registros', x: 94, y: 22, info: 'El servidor con las historias clínicas. Le da igual por qué medio llegue cada solicitud.' },
  ];
  links: NetLink[] = [{ a: 'mon', b: 'ap', kind: 'wifi' }, { a: 'tab', b: 'ap', kind: 'wifi' }, { a: 'ap', b: 'sw' }, { a: 'pc', b: 'sw' }, { a: 'sw', b: 'cen', kind: 'fibra', label: 'Fibra' }, { a: 'cen', b: 'srv' }];
  alcance: Bar[] = [{ n: 'Wi-Fi en interiores', v: 30, t: 'Unos 30 m' }, { n: 'Par trenzado', v: 100, t: '100 m' }, { n: 'Fibra multimodo', v: 400, t: '400 m' }, { n: 'Fibra monomodo', v: 40000, t: '40 km' }];
}
