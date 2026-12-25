import { Component } from '@angular/core';
import { KIT } from '../ui/kit';

@Component({ selector: 'page-casos-velocidad', imports: [KIT], templateUrl: './casos-velocidad-y-datos.html' })
export class Page {
  idle = `C:\\> ping 203.0.113.20

Respuesta desde 203.0.113.20: bytes=32 tiempo=18ms TTL=54
Respuesta desde 203.0.113.20: bytes=32 tiempo=19ms TTL=54
Respuesta desde 203.0.113.20: bytes=32 tiempo=18ms TTL=54
Respuesta desde 203.0.113.20: bytes=32 tiempo=20ms TTL=54`;
  busy = `C:\\> ping 203.0.113.20     # mientras se sube un video

Respuesta desde 203.0.113.20: bytes=32 tiempo=241ms TTL=54
Respuesta desde 203.0.113.20: bytes=32 tiempo=312ms TTL=54
Tiempo de espera agotado para esta solicitud.
Respuesta desde 203.0.113.20: bytes=32 tiempo=287ms TTL=54`;
}
