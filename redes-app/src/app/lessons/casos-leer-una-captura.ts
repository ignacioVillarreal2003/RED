import { Component } from '@angular/core';
import { KIT } from '../ui/kit';

@Component({ selector: 'page-casos-captura', imports: [KIT], templateUrl: './casos-leer-una-captura.html' })
export class Page {
  cap = `N.  Tiempo   Origen          Destino         Prot.  Información
1   0.000    192.168.1.20    192.168.1.1     DNS    Consulta A tienda.example
2   0.024    192.168.1.1     192.168.1.20    DNS    Respuesta A 203.0.113.80
3   0.025    192.168.1.20    203.0.113.80    TCP    51844 > 80 [SYN] Seq=0
4   0.055    203.0.113.80    192.168.1.20    TCP    80 > 51844 [SYN, ACK] Seq=0 Ack=1
5   0.055    192.168.1.20    203.0.113.80    TCP    51844 > 80 [ACK] Seq=1 Ack=1
6   0.056    192.168.1.20    203.0.113.80    HTTP   GET /catalogo HTTP/1.1
7   0.296    203.0.113.80    192.168.1.20    HTTP   HTTP/1.1 200 OK (text/html)
8   0.297    192.168.1.20    203.0.113.80    TCP    51844 > 80 [FIN, ACK]
9   0.327    203.0.113.80    192.168.1.20    TCP    80 > 51844 [ACK]`;
  bad = `1   0.000    192.168.1.20    192.168.1.1     DNS    Consulta A tienda.example
2   0.021    192.168.1.1     192.168.1.20    DNS    Respuesta A 203.0.113.80
3   0.022    192.168.1.20    203.0.113.80    TCP    51850 > 80 [SYN] Seq=0
4   1.030    192.168.1.20    203.0.113.80    TCP    [Retransmisión] 51850 > 80 [SYN] Seq=0
5   3.046    192.168.1.20    203.0.113.80    TCP    [Retransmisión] 51850 > 80 [SYN] Seq=0`;
}
