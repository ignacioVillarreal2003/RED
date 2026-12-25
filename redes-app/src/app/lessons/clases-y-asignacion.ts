import { Component } from '@angular/core';
import { KIT, Bar, Era } from '../ui/kit';
import { ClassLab } from '../labs/class-lab';

@Component({ selector: 'page-clases-y-asignacion', imports: [KIT, ClassLab], templateUrl: './clases-y-asignacion.html' })
export class Page {
  share: Bar[] = [{ n: 'Clase A', v: 50, t: '50 %' }, { n: 'Clase B', v: 25, t: '25 %' }, { n: 'Clase C', v: 12.5, t: '12,5 %' }, { n: 'Clases D y E', v: 12.5, t: '12,5 %' }];
  chain: Era[] = [
    { y: '1', t: 'IANA', d: 'Administra todas las direcciones IPv4 e IPv6. Entrega bloques enormes a los registros regionales.' },
    { y: '2', t: 'RIR', d: 'Son cinco, uno por región. Asignan direcciones a los proveedores y a organizaciones que las justifiquen.' },
    { y: '3', t: 'ISP', d: 'El proveedor reparte bloques entre sus clientes y entre proveedores más pequeños.' },
    { y: '4', t: 'Tu red', d: 'Tu router recibe una pública del proveedor. Hacia adentro usa privadas, que no hay que pedirle a nadie.' },
  ];
}
