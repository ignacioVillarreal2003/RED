import { Component } from '@angular/core';
import { Actor, KIT, Msg } from '../ui/kit';

@Component({ selector: 'page-nd-mas-alla', imports: [KIT], templateUrl: './nd-mas-alla-de-la-pregunta.html' })
export class Page {
  actors: Actor[] = [{ label: 'PC1', icon: 'pc' }, { label: 'R1', icon: 'router' }, { label: 'R2', icon: 'router' }];
  msgs: Msg[] = [
    { from: 0, to: 1, label: 'Paquete para Lagos', text: 'PC1 usa a R1 como puerta de enlace para todo lo que está lejos.' },
    { from: 1, to: 2, label: 'Va por R2', text: 'R1 mira su tabla. A Lagos se llega por R2, que está en el mismo enlace que PC1. Le entrega el paquete por la interfaz por la que entró.' },
    { from: 1, to: 0, label: 'Redirección', text: 'R1 le avisa a PC1: «Para esa dirección, usa a fe80::2». Puede incluir la MAC de R2, y así PC1 se ahorra la pregunta.' },
    { from: 0, to: 2, label: 'Los siguientes, directo', text: 'PC1 anota la excepción, válida solo para ese destino. El resto sigue saliendo por R1.' },
  ];
  guard = `S2(config)# ipv6 nd raguard policy USUARIOS
S2(config-nd-raguard)# device-role host
S2(config-nd-raguard)# exit
S2(config)# interface range fastethernet 0/1 - 24
S2(config-if-range)# ipv6 nd raguard attach-policy USUARIOS`;
}
