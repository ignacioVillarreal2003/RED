import { Component } from '@angular/core';
import { KIT } from '../ui/kit';

@Component({ selector: 'page-casos-planos', imports: [KIT], templateUrl: './casos-los-planos-de-la-sede.html' })
export class Page {
  plano = `Plano lógico de S1 (hace 14 meses)
Gi0/1   R1   G0/2/0
Gi0/2   S2   Gi0/1`;
  vecinos = `S1# show cdp neighbors
Device ID   Local Intrfce   Capability   Platform   Port ID
R1          Gig 0/1         R            ISR4331    Gig 0/2/0
S2          Fas 0/24        S            WS-C2960   Fas 0/24
S9          Fas 0/11        S            WS-C2950   Fas 0/1`;
  trafico = `Entre sucursales, por día
Lagos  y Warri     310 GB
Lagos  y Kano       18 GB
Kano   y Enugu      12 GB
Abuya  y las demás   9 GB
Resto                6 GB`;
  mac = `S3# show mac address-table interface Fa0/5
Vlan    Mac Address       Type        Ports
   1    00aa.1111.0001    DYNAMIC     Fa0/5
   1    00aa.1111.0002    DYNAMIC     Fa0/5
   1    00aa.1111.0003    DYNAMIC     Fa0/5
   1    00aa.1111.0004    DYNAMIC     Fa0/5

S3# show interfaces Fa0/5
  Half-duplex, 100Mb/s
  58214 collisions
  0 late collision`;
}
