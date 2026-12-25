import { Component } from '@angular/core';
import { Bar, KIT } from '../ui/kit';

@Component({ selector: 'page-categorias', imports: [KIT], templateUrl: './categorias-y-presupuestos.html' })
export class Page {
  poe: Bar[] = [{ n: '802.3af (PoE)', v: 12.95, t: '12.95 W' }, { n: '802.3at (PoE+)', v: 25.5, t: '25.5 W' }, { n: '802.3bt tipo 3', v: 51, t: '51 W' }, { n: '802.3bt tipo 4', v: 71.3, t: '71.3 W' }];
}
