import { Component } from '@angular/core';
import { KIT, Bar } from '../ui/kit';
import { PathLab } from '../labs/path-lab';
import { DownloadLab } from '../labs/download-lab';
import { QueueLab } from '../labs/queue-lab';

@Component({ selector: 'page-ancho', imports: [KIT, PathLab, DownloadLab, QueueLab], templateUrl: './ancho-de-banda-y-rendimiento.html' })
export class Page {
  usos: Bar[] = [{ n: 'Llamada de voz', v: .1, t: '0.1 Mbps' }, { n: 'Música', v: .3, t: '0.3 Mbps' }, { n: 'Videollamada HD', v: 3, t: '3 Mbps' }, { n: 'Película HD', v: 5, t: '5 Mbps' }, { n: 'Película 4K', v: 25, t: '25 Mbps' }];
  demoras: Bar[] = [{ n: 'Dentro de tu casa', v: 1, t: '1 ms' }, { n: 'La misma ciudad', v: 10, t: '10 ms' }, { n: 'Satélite de órbita baja', v: 40, t: '40 ms' }, { n: 'Otro continente', v: 150, t: '150 ms' }, { n: 'Satélite geoestacionario', v: 600, t: '600 ms' }];
  vueltas: Bar[] = [{ n: 'Vuelta 1', v: 10, t: '10 paquetes' }, { n: 'Vuelta 2', v: 20, t: '20 paquetes' }, { n: 'Vuelta 3', v: 40, t: '40 paquetes' }, { n: 'Vuelta 4', v: 80, t: '80 paquetes' }, { n: 'Vuelta 5', v: 160, t: '160 paquetes' }];
  ping = `C:\\> ping example.com

Haciendo ping a example.com con 32 bytes de datos:
Respuesta desde 203.0.113.10: bytes=32 tiempo=24ms TTL=52
Respuesta desde 203.0.113.10: bytes=32 tiempo=23ms TTL=52
Respuesta desde 203.0.113.10: bytes=32 tiempo=61ms TTL=52
Respuesta desde 203.0.113.10: bytes=32 tiempo=24ms TTL=52

Mínimo = 23ms, Máximo = 61ms, Media = 33ms`;
}
