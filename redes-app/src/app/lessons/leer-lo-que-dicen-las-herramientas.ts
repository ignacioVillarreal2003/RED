import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { TraceReadLab } from '../labs/trace-read-lab';

@Component({ selector: 'page-leer-herramientas', imports: [KIT, TraceReadLab], templateUrl: './leer-lo-que-dicen-las-herramientas.html' })
export class Page {
  netstat = `C:\\> netstat -ano

  Proto  Dirección local       Dirección remota      Estado       PID
  TCP    0.0.0.0:445           0.0.0.0:0             LISTENING    4
  TCP    10.63.11.52:58520     203.0.113.10:443      ESTABLISHED  9120
  TCP    10.63.11.52:58533     198.51.100.24:443     SYN_SENT     9120`;
  nslookup = `C:\\> nslookup intranet.red.test
Servidor:  dns.red.test
Address:   10.50.99.10

*** dns.red.test no encuentra intranet.red.test: Non-existent domain

C:\\> nslookup intranet.red.test 10.50.99.11
Servidor:  dns2.red.test
Address:   10.50.99.11

Nombre:   intranet.red.test
Address:  10.50.99.20`;
}
