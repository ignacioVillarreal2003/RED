import { Component } from '@angular/core';
import { Bar, KIT, Part } from '../ui/kit';
import { StackLab } from '../labs/stack-lab';

@Component({ selector: 'page-pila', imports: [KIT, StackLab], templateUrl: './la-pila-de-protocolos.html' })
export class Page {
  msg: Part[] = [
    { t: 'Ethernet', n: 'Ethernet, acceso a la red', d: 'Rige la comunicación de una tarjeta de red a otra dentro de la misma red. Se renueva en cada tramo.', c: 4 },
    { t: 'IP', n: 'IP, internet', d: 'Rige el viaje desde el origen hasta el destino final. Los routers leen esta parte para saber adónde va el paquete.', c: 3 },
    { t: 'TCP', n: 'TCP, transporte', d: 'Procura que todo llegue de forma confiable. Si los paquetes llegan desordenados, los reordena.', c: 2 },
    { t: 'HTTP', n: 'HTTP, aplicación', d: 'Rige el pedido y la entrega de la página web.', c: 1 },
    { t: 'La página', n: 'Datos', d: 'El HTML que verás en pantalla. Es lo único que te interesa a ti.', c: 1, w: 2.4 },
  ];
  bytes: Bar[] = [{ n: 'Ethernet', v: 18, t: '18 bytes' }, { n: 'IPv4', v: 20, t: '20 bytes' }, { n: 'TCP', v: 20, t: '20 bytes' }, { n: 'Datos', v: 1460, t: '1460 bytes' }];
}
