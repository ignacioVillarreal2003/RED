import { Component } from '@angular/core';
import { KIT } from '../ui/kit';

@Component({ selector: 'page-casos-diagnosticos', imports: [KIT], templateUrl: './casos-diagnosticos-completos.html' })
export class Page {
  c1 = `C:\\> ping 192.168.1.1
Respuesta desde 192.168.1.1: bytes=32 tiempo=1ms TTL=64

C:\\> ping 203.0.113.10
Respuesta desde 203.0.113.10: bytes=32 tiempo=14ms TTL=54

C:\\> ping www.tienda.example
La solicitud de ping no pudo encontrar el host www.tienda.example.

C:\\> nslookup www.tienda.example 192.0.2.53
Nombre:   www.tienda.example
Address:  203.0.113.80`;
  c2 = `C:\\> ping -t 192.168.1.1
Respuesta desde 192.168.1.1: bytes=32 tiempo=1ms TTL=64
Respuesta desde 192.168.1.1: bytes=32 tiempo=2ms TTL=64
Tiempo de espera agotado para esta solicitud.
Respuesta desde 192.168.1.1: bytes=32 tiempo=148ms TTL=64
Tiempo de espera agotado para esta solicitud.
Respuesta desde 192.168.1.1: bytes=32 tiempo=1ms TTL=64`;
  c4 = `C:\\> tracert -d 10.30.0.15
  1     1 ms     1 ms     1 ms  10.10.0.1
  2     8 ms     8 ms     9 ms  10.0.0.2
  3  10.0.0.2  informes: Red de destino inaccesible.`;
}
