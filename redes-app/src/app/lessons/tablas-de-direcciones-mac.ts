import { Component } from '@angular/core';
import { KIT, NetLink, NetNode } from '../ui/kit';
import { LearnLab } from '../labs/learn-lab';

@Component({ selector: 'page-tablas', imports: [KIT, LearnLab], templateUrl: './tablas-de-direcciones-mac.html' })
export class Page {
  tabla = 'Switch> show mac address-table\n\nVlan    Mac Address       Type       Ports\n----    --------------    -------    -----\n   1    0000.5e00.530a    DYNAMIC    Fa0/1\n   1    0000.5e00.530d    DYNAMIC    Fa0/4\n   1    0000.5e00.5321    DYNAMIC    Gi0/1\n   1    0000.5e00.5322    DYNAMIC    Gi0/1';
  nodes: NetNode[] = [
    { id: 'h1', icon: 'pc', label: 'H1', x: 7, y: 20, info: 'S1 la aprendió en Fa0/1. S2 la conoce por Gi0/1, el puerto que lo une con S1.' },
    { id: 'h2', icon: 'pc', label: 'H2', x: 7, y: 72, info: 'S1 la aprendió en Fa0/2. Para S2 también está detrás de Gi0/1.' },
    { id: 's1', icon: 'switch', label: 'Switch S1', x: 34, y: 46, info: 'En su tabla, H5 y H6 comparten el puerto Gi0/1. No sabe que hay otro switch: solo sabe que esas direcciones llegan por ahí.' },
    { id: 's2', icon: 'switch', label: 'Switch S2', x: 66, y: 46, info: 'Es la situación inversa: H1 y H2 figuran en su puerto Gi0/1.' },
    { id: 'h5', icon: 'pc', label: 'H5', x: 93, y: 20, info: 'S2 la aprendió en Fa0/1. S1 la tiene en Gi0/1.' },
    { id: 'h6', icon: 'pc', label: 'H6', x: 93, y: 72, info: 'S2 la aprendió en Fa0/2. S1 la tiene en Gi0/1, igual que a H5.' },
  ];
  links: NetLink[] = [{ a: 'h1', b: 's1', label: 'Fa0/1' }, { a: 'h2', b: 's1', label: 'Fa0/2' }, { a: 's1', b: 's2', label: 'Gi0/1' }, { a: 's2', b: 'h5', label: 'Fa0/1' }, { a: 's2', b: 'h6', label: 'Fa0/2' }];
}
