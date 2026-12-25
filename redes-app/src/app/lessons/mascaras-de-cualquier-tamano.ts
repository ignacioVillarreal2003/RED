import { Component } from '@angular/core';
import { KIT, Part } from '../ui/kit';

@Component({ selector: 'page-mascaras', imports: [KIT], templateUrl: './mascaras-de-cualquier-tamano.html' })
export class Page {
  and = `Dirección   172. 16. 85.200    10101100.00010000.0101 0101.11001000
Máscara     255.255.240.  0    11111111.11111111.1111 0000.00000000
                               ------------------------------------
Red         172. 16. 80.  0    10101100.00010000.0101 0000.00000000`;
  header: Part[] = [
    { t: 'Versión', n: 'Versión', d: 'Un 4 en IPv4. Es lo primero que lee cualquier equipo, para saber cómo interpretar el resto.', c: 1 },
    { t: 'Largo total', n: 'Largo total', d: 'Tamaño del paquete en bytes, con encabezado incluido. El campo permite hasta 65 535, aunque lo habitual son 1500.', c: 1, w: 2 },
    { t: 'TTL', n: 'Tiempo de vida', d: 'Baja en uno en cada router. Al llegar a cero, el paquete se descarta. Evita que un error de rutas lo haga circular para siempre.', c: 2 },
    { t: 'Protocolo', n: 'Protocolo', d: 'Qué hay adentro: 1 es ICMP, 6 es TCP y 17 es UDP.', c: 3 },
    { t: 'Origen', n: 'Dirección de origen', d: 'Treinta y dos bits. A esta dirección se contesta.', c: 4, w: 3 },
    { t: 'Destino', n: 'Dirección de destino', d: 'Treinta y dos bits. Los routers la comparan con su tabla.', c: 4, w: 3 },
  ];
}
