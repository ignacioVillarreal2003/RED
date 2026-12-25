import { Component } from '@angular/core';
import { KIT } from '../ui/kit';

@Component({ selector: 'page-casos-nat', imports: [KIT], templateUrl: './casos-puertas-y-traducciones.html' })
export class Page {
  cfg = `R1(config)# interface GigabitEthernet0/0
R1(config-if)# ip address 192.168.1.1 255.255.255.0
R1(config-if)# ip nat inside
R1(config-if)# interface GigabitEthernet0/1
R1(config-if)# ip address 203.0.113.5 255.255.255.252
R1(config-if)# ip nat outside
R1(config-if)# exit

R1(config)# access-list 1 permit 192.168.1.0 0.0.0.255
R1(config)# ip nat inside source list 1 interface GigabitEthernet0/1 overload
R1(config)# ip route 0.0.0.0 0.0.0.0 203.0.113.6`;
  tab = `R1# show ip nat translations

Pro  Inside global        Inside local         Outside local        Outside global
tcp  203.0.113.5:51844    192.168.1.10:51844   198.51.100.7:443     198.51.100.7:443
tcp  203.0.113.5:1024     192.168.1.22:51844   198.51.100.7:443     198.51.100.7:443
udp  203.0.113.5:60112    192.168.1.10:60112   198.51.100.53:53     198.51.100.53:53
tcp  203.0.113.5:443      192.168.1.50:443     ---                  ---`;
}
