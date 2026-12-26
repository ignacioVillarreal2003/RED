import { Component } from '@angular/core';
import { KIT } from '../ui/kit';

@Component({ selector: 'page-casos-soporte', imports: [KIT], templateUrl: './casos-una-semana-de-soporte.html' })
export class Page {
  lunes = `Desde sala de reuniones, 10:05 (20 personas)
  Señal −52 dBm   Canal 6   Enlace 144 Mbps   Descarga 1.9 Mbps

Desde sala de reuniones, 13:00 (vacía)
  Señal −52 dBm   Canal 6   Enlace 144 Mbps   Descarga 71 Mbps`;
  martes = `S9# show interfaces gigabitethernet 0/7 | include duplex|CRC|input errors
  Full-duplex, 100Mb/s, media type is 10/100/1000BaseTX
     41288 input errors, 41288 CRC, 0 frame, 0 overrun, 0 ignored`;
  jueves = `C:\\> tracert -d 10.64.10.5

  1    1 ms    1 ms    1 ms  10.63.11.1
  2    8 ms    8 ms    8 ms  10.69.63.1
  3    *       *       *     Tiempo de espera agotado
  4    *       *       *     Tiempo de espera agotado`;
  jueves2 = `R4# show ip route | include 10.63
S     10.63.10.0/24 [1/0] via 10.69.64.1`;
  viernes = `C:\\> nslookup pagos.red.test
Servidor:  UnKnown
Address:   192.168.0.1

*** UnKnown no encuentra pagos.red.test: Non-existent domain`;
}
