import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { ThreePingsLab } from '../labs/three-pings-lab';

@Component({ selector: 'page-router-hacia-afuera', imports: [KIT, ThreePingsLab], templateUrl: './del-router-hacia-afuera.html' })
export class Page {
  estado = `Conexión a Internet
  Tipo              Automática (DHCP)
  Dirección IP      64.100.0.11
  Máscara           255.255.255.0
  Puerta de enlace  64.100.0.1
  DNS               64.100.0.53`;
}
