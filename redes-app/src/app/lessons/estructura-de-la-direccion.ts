import { Component } from '@angular/core';
import { KIT, Part } from '../ui/kit';
import { OfficeLab } from '../labs/office-lab';

@Component({ selector: 'page-estructura', imports: [KIT, OfficeLab], templateUrl: './estructura-de-la-direccion.html' })
export class Page {
  parts: Part[] = [
    { t: '192.168.3', n: 'Parte de red', d: 'Dice en qué red está el equipo. Es idéntica en todas las computadoras de Ventas.', c: 1 },
    { t: '.10', n: 'Parte de host', d: 'Dice cuál de los equipos de esa red es. Ningún otro de Ventas puede tener el 10.', c: 2 },
  ];
}
