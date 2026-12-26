import { Component } from '@angular/core';
import { KIT } from '../ui/kit';

@Component({ selector: 'page-casos-tablas', imports: [KIT], templateUrl: './casos-las-tablas-de-la-sede.html' })
export class Page {
  vpn = `C:\\Users\\musa> route print -4
Network Destination        Netmask         Gateway        Interface   Metric
          0.0.0.0          0.0.0.0     192.168.1.1    192.168.1.105     50
         10.8.0.0    255.255.255.0         On-link       10.8.0.14    257
      192.168.1.0    255.255.255.0         On-link   192.168.1.105    306
      192.168.1.0    255.255.255.0        10.8.0.1       10.8.0.14    512`;
  fija = `C:\\Windows\\system32> route add 192.168.1.50 mask 255.255.255.255 10.8.0.1`;
  traza = `TI> tracert 10.62.0.10
  1    <1 ms   10.50.11.1
  2     4 ms   10.69.1.2
  3     4 ms   10.69.1.1
  4     8 ms   10.69.1.2
  5     8 ms   10.69.1.1
  ...`;
  bucle = `R1# show ip route 10.62.0.10
S    10.62.0.0/24 [1/0] via 10.69.1.2

LAGOS# show ip route 10.62.0.10
S*   0.0.0.0/0 [1/0] via 10.69.1.1`;
  tapa = `R1# show ip route 10.61.0.10
S    10.61.0.0/24 [1/0] via 10.69.1.2

R1# show ip ospf neighbor
Neighbor ID     State      Address        Interface
10.69.9.2       FULL/DR    10.69.2.2      GigabitEthernet0/0/2`;
  edad = `09:14   O   10.61.0.0/24 [110/2] via 10.69.1.2, 00:00:41, GigabitEthernet0/0/1
09:16   O   10.61.0.0/24 [110/3] via 10.69.2.2, 00:00:06, GigabitEthernet0/0/2
09:17   O   10.61.0.0/24 [110/2] via 10.69.1.2, 00:00:12, GigabitEthernet0/0/1
09:21   O   10.61.0.0/24 [110/3] via 10.69.2.2, 00:00:03, GigabitEthernet0/0/2`;
}
