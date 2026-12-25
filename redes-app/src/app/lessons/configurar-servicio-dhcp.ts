import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { ServiceLab } from '../labs/service-lab';

@Component({ selector: 'page-configurar-servicio-dhcp', imports: [KIT, ServiceLab], templateUrl: './configurar-servicio-dhcp.html' })
export class Page {
  ios = ['ip dhcp excluded-address 172.16.0.1 172.16.0.99', 'ip dhcp pool PLANTA', ' network 172.16.0.0 255.255.255.0', ' default-router 172.16.0.1', ' dns-server 172.16.0.1', ' lease 1'].join('\n');
}
