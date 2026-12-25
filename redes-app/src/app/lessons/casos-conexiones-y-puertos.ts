import { Component } from '@angular/core';
import { KIT } from '../ui/kit';

@Component({ selector: 'page-casos-puertos', imports: [KIT], templateUrl: './casos-conexiones-y-puertos.html' })
export class Page {
  tests = `$ nc -vz 10.0.0.5 443
Connection to 10.0.0.5 443 port [tcp/https] succeeded!

$ nc -vz 10.0.0.5 8080
nc: connect to 10.0.0.5 port 8080 (tcp) failed: Connection refused

$ nc -vz -w 5 10.0.0.5 3389
nc: connect to 10.0.0.5 port 3389 (tcp) timed out`;
  who = `C:\\> netstat -ano | findstr :8080
  TCP    0.0.0.0:8080      0.0.0.0:0          LISTENING       4312

C:\\> tasklist /fi "PID eq 4312"
Nombre de imagen               PID Nombre de sesión     Uso de memoria
========================= ======== ================ =================
java.exe                      4312 Console                 412,884 KB`;
  seq = `1  Cliente  > Servidor   Seq=1      Ack=1      Datos=200
2  Servidor > Cliente    Seq=1      Ack=201    Datos=1460
3  Servidor > Cliente    Seq=1461   Ack=201    Datos=1460    # se pierde
4  Servidor > Cliente    Seq=2921   Ack=201    Datos=1460
5  Cliente  > Servidor   Seq=201    Ack=1461   Datos=0
6  Cliente  > Servidor   Seq=201    Ack=1461   Datos=0       # repetido
7  Servidor > Cliente    Seq=1461   Ack=201    Datos=1460    # reenvío
8  Cliente  > Servidor   Seq=201    Ack=4381   Datos=0`;
  listen = `$ ss -tln
State    Local Address:Port
LISTEN   127.0.0.1:5432
LISTEN   0.0.0.0:80
LISTEN   0.0.0.0:22`;
}
