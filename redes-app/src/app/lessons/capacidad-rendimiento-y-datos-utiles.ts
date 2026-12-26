import { Component } from '@angular/core';
import { Bar, KIT } from '../ui/kit';
import { OverheadLab } from '../labs/overhead-lab';

@Component({ selector: 'page-capacidad', imports: [KIT, OverheadLab], templateUrl: './capacidad-rendimiento-y-datos-utiles.html' })
export class Page {
  camino: Bar[] = [{ n: 'PC a switch', v: 1000, t: '1000 Mbps' }, { n: 'Switch a router', v: 1000, t: '1000 Mbps' }, { n: 'Router a proveedor', v: 50, t: '50 Mbps' }, { n: 'Red del proveedor', v: 10000, t: '10 000 Mbps' }, { n: 'Servidor', v: 1000, t: '1000 Mbps' }];
  prueba = `# Prueba de velocidad de la oficina, plan de 100 Mbps
Latencia          14 ms
Descarga          80.78 Mbps
Subida            8.78 Mbps`;
}
