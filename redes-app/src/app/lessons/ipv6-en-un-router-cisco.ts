import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { SixCliLab } from '../labs/six-cli-lab';

@Component({ selector: 'page-six-cli', imports: [KIT, SixCliLab], templateUrl: './ipv6-en-un-router-cisco.html' })
export class Page {
  cfg = `R1(config)# ipv6 unicast-routing
R1(config)# interface gigabitethernet 0/0/0
R1(config-if)# ipv6 address 2001:db8:50:11::1/64
R1(config-if)# ipv6 address fe80::1 link-local
R1(config-if)# no shutdown
R1(config-if)# exit
R1(config)# interface gigabitethernet 0/0/1
R1(config-if)# ipv6 address 2001:db8:50:100::1/64
R1(config-if)# ipv6 address fe80::1 link-local
R1(config-if)# no shutdown`;
}
