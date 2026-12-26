import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { SixReadLab } from '../labs/six-read-lab';

@Component({ selector: 'page-six-read', imports: [KIT, SixReadLab], templateUrl: './comprobar-ipv6-en-un-router.html' })
export class Page {
  una = `R1# show ipv6 interface gigabitethernet 0/0/0
GigabitEthernet0/0/0 is up, line protocol is up
  IPv6 is enabled, link-local address is FE80::1
  Global unicast address(es):
    2001:DB8:50:11::1, subnet is 2001:DB8:50:11::/64
  Joined group address(es):
    FF02::1
    FF02::2
    FF02::1:FF00:1`;
  ping = `R1# ping fe80::21
Output Interface: GigabitEthernet0/0/0
Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to FE80::21, timeout is 2 seconds:
!!!!!`;
}
