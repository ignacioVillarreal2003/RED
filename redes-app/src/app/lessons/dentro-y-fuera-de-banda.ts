import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { AccessWayLab } from '../labs/access-way-lab';

@Component({ selector: 'page-banda', imports: [KIT, AccessWayLab], templateUrl: './dentro-y-fuera-de-banda.html' })
export class Page {
  svi = `S9(config)# interface vlan 11
S9(config-if)# ip address 10.63.11.2 255.255.255.0
S9(config-if)# no shutdown
S9(config-if)# exit
S9(config)# ip default-gateway 10.63.11.1`;
}
