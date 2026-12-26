import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { ReadMapLab } from '../labs/read-map-lab';

@Component({ selector: 'page-diagrama-logico', imports: [KIT, ReadMapLab], templateUrl: './leer-un-diagrama-logico.html' })
export class Page {
  tarjeta = `Puerto    Conecta con     Dirección            Notas
G0/0/0    Proveedor       asignada por el ISP  Salida a Internet, NAT
G0/2/0    S1  G0/1        10.50.10.1/24        Servidores, sin DHCP
G0/0/1    S2  G0/1        10.50.11.1/24        TI, DHCP .100 a .199
G0/2/1    S3  G0/1        10.50.100.1/24       Aula 1, DHCP
G0/1/0    S4  G0/1        10.50.101.1/24       Aula 2, DHCP
G0/1/1    S5  G0/1        10.50.102.1/24       Aula 3, DHCP`;
}
