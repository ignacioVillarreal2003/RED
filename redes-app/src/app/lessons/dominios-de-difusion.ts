import { Component } from '@angular/core';
import { KIT, NetLink, NetNode, NetZone } from '../ui/kit';
import { DomainLab } from '../labs/domain-lab';
import { BorrowLab } from '../labs/borrow-lab';

@Component({ selector: 'page-dominios-de-difusion', imports: [KIT, DomainLab, BorrowLab], templateUrl: './dominios-de-difusion.html' })
export class Page {
  zones: NetZone[] = [{ label: 'Dominio de difusión', x: 0, y: 0, w: 70, h: 100 }];
  nodes: NetNode[] = [
    { id: 'a', icon: 'switch', label: 'Switch 2', x: 9, y: 18, info: 'Recibe la difusión, la repite por sus puertos y la entrega a sus usuarios.' },
    { id: 'b', icon: 'switch', label: 'Switch 3', x: 9, y: 50, info: 'También la repite. Un switch no pone límites a una difusión.' },
    { id: 'c', icon: 'switch', label: 'Switch 4', x: 9, y: 82, info: 'Agregar más switches agranda el dominio, no lo divide.' },
    { id: 's', icon: 'switch', label: 'Switch 1', x: 36, y: 50, info: 'Copia la difusión hacia los otros tres switches y hacia el router.' },
    { id: 'r', icon: 'router', label: 'R1', x: 68, y: 50, info: 'La recibe por G0/0 y ahí termina. No la reenvía por ninguna otra interfaz. Por eso es el borde del dominio.' },
    { id: 'n', icon: 'cloud', label: 'Internet', x: 93, y: 50, info: 'Está fuera del dominio. Ninguna difusión de esta red llega hasta aquí.' },
  ];
  links: NetLink[] = [{ a: 'a', b: 's' }, { a: 'b', b: 's' }, { a: 'c', b: 's' }, { a: 's', b: 'r', label: 'G0/0' }, { a: 'r', b: 'n', kind: 'wan' }];
}
