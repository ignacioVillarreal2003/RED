import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { HostTableLab } from '../labs/host-table-lab';

@Component({ selector: 'page-host-table-203', imports: [KIT, HostTableLab], templateUrl: './la-tabla-de-un-host.html' })
export class Page {
  win = `C:\\Users\\halimah> route print -4

IPv4 Route Table
Network Destination        Netmask          Gateway       Interface  Metric
          0.0.0.0          0.0.0.0       10.50.11.1     10.50.11.21     25
       10.50.11.0    255.255.255.0         On-link      10.50.11.21    281
      10.50.11.21  255.255.255.255         On-link      10.50.11.21    281`;
  lin = `$ ip route
default via 10.50.11.1 dev eth0 proto dhcp metric 100
10.50.11.0/24 dev eth0 proto kernel scope link src 10.50.11.21`;
}
