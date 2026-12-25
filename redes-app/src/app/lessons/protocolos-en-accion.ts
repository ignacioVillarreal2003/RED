import { Component } from '@angular/core';
import { KIT, Part } from '../ui/kit';

@Component({ selector: 'page-protocolos-en-accion', imports: [KIT], templateUrl: './protocolos-en-accion.html' })
export class Page {
  frame: Part[] = [
    { t: 'Preámbulo 8', n: 'Preámbulo y separación', d: 'Ocho bytes para sincronizar y otros doce de silencio entre tramas. Ocupan el cable aunque ningún programa los vea.', w: 1, c: 4 },
    { t: 'Ethernet 14', n: 'Encabezado de Ethernet', d: 'Direcciones MAC de destino y origen, y el tipo de contenido.', w: 1, c: 1 },
    { t: 'IP 20', n: 'Encabezado de IPv4', d: 'Direcciones IP, TTL y qué protocolo viene adentro.', w: 1, c: 2 },
    { t: 'TCP 20', n: 'Encabezado de TCP', d: 'Puertos, número de secuencia, confirmación y ventana.', w: 1, c: 3 },
    { t: 'Datos 1460', n: 'Datos de la aplicación', d: 'Lo único que le importa al usuario. Es lo que queda de los 1500 bytes de la MTU después de IP y TCP.', w: 5, c: 1 },
    { t: 'FCS 4', n: 'Verificación', d: 'Permite descubrir si algún bit llegó cambiado.', w: 1, c: 4 },
  ];
  layers = `Frame 214: 583 bytes on wire
Ethernet II, Src: 3c:84:6a:10:22:f1, Dst: 00:1b:0c:9e:41:07
Internet Protocol Version 4, Src: 192.168.1.20, Dst: 203.0.113.80
Transmission Control Protocol, Src Port: 51844, Dst Port: 80
Hypertext Transfer Protocol
    GET /catalogo HTTP/1.1`;
}
