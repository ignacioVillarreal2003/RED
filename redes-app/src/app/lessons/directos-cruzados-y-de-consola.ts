import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { LinkLab } from '../labs/link-lab';
import { PinoutLab } from '../labs/pinout-lab';

@Component({ selector: 'page-directos', imports: [KIT, LinkLab, PinoutLab], templateUrl: './directos-cruzados-y-de-consola.html' })
export class Page {
  consola = `Contacto en un extremo    1  2  3  4  5  6  7  8
Directo                   1  2  3  4  5  6  7  8
Cruzado (10/100)          3  6  1  4  5  2  7  8
De consola                8  7  6  5  4  3  2  1`;
}
