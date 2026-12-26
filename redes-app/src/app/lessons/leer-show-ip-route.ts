import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { RouteReadLab } from '../labs/route-read-lab';

@Component({ selector: 'page-route-read-203', imports: [KIT, RouteReadLab], templateUrl: './leer-show-ip-route.html' })
export class Page {
  parts = [
    { t: 'O', n: 'Origen de la ruta', d: 'Cómo se enteró el router. O es OSPF.', w: 1 },
    { t: '10.61.0.0/24', n: 'Red de destino', d: 'La red a la que lleva esta línea, con su prefijo.', w: 3 },
    { t: '110', n: 'Distancia administrativa', d: 'Cuánto se confía en el origen. Menos es mejor. Solo se compara entre orígenes distintos para la misma red.', w: 1.3 },
    { t: '2', n: 'Métrica', d: 'Lo que cuesta el camino, según el protocolo. En OSPF suma los costos de los enlaces: aquí, 1 del enlace y 1 de la red de Lagos.', w: 1 },
    { t: '10.69.1.2', n: 'Siguiente salto', d: 'El router al que se entrega el paquete.', w: 2.4 },
    { t: '00:02:45', n: 'Antigüedad', d: 'Hace cuánto que la ruta está así. Aquí, 2 minutos y 45 segundos.', w: 2.2 },
    { t: 'Gi0/0/1', n: 'Interfaz de salida', d: 'La puerta por la que sale. En la salida completa aparece como GigabitEthernet0/0/1.', w: 2 },
  ];
}
