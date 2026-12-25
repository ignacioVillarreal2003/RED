import { Component } from '@angular/core';
import { KIT, Part } from '../ui/kit';
import { MaskLab } from '../labs/mask-lab';
import { RoutesLab } from '../labs/routes-lab';
import { LogicLab } from '../labs/logic-lab';

@Component({ selector: 'page-redes-hosts', imports: [KIT, MaskLab, RoutesLab, LogicLab], templateUrl: './redes-y-hosts.html' })
export class Page {
  tel: Part[] = [
    { t: '+1', n: 'Código de país', d: 'La central de otro país solo mira esto para saber hacia dónde enviar la llamada.', c: 1 },
    { t: '212', n: 'Código de área', d: 'Dentro del país, acota la región.', c: 3 },
    { t: '555', n: 'Central', d: 'Dentro de la región, indica la central telefónica. Hasta aquí llega lo que equivale a la parte de red.', c: 4 },
    { t: '0142', n: 'Número local', d: 'Equivale a la parte de host. Solo le importa a la última central.', c: 2 },
  ];
}
