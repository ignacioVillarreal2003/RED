import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { RaFlagsLab } from '../labs/ra-flags-lab';

@Component({ selector: 'page-ra-flags', imports: [KIT, RaFlagsLab], templateUrl: './tres-maneras-de-obtener-una-direccion.html' })
export class Page {
  dos = `R1(config)# interface gigabitethernet 0/0/0
R1(config-if)# ipv6 nd other-config-flag`;
  tres = `R1(config-if)# ipv6 nd managed-config-flag
R1(config-if)# ipv6 nd prefix default no-autoconfig`;
}
