import { Component } from '@angular/core';
import { KIT } from '../ui/kit';

@Component({ selector: 'page-casos-dhcp', imports: [KIT], templateUrl: './casos-dhcp-paso-a-paso.html' })
export class Page {
  cfg = `R1(config)# ip dhcp excluded-address 192.168.40.1 192.168.40.20
R1(config)# ip dhcp pool OFICINA
R1(dhcp-config)# network 192.168.40.0 255.255.255.0
R1(dhcp-config)# default-router 192.168.40.1
R1(dhcp-config)# dns-server 192.168.40.5
R1(dhcp-config)# lease 8
R1(dhcp-config)# end`;
  bind = `R1# show ip dhcp binding

IP address       Hardware address      Lease expiration        Type
192.168.40.21    013c.846a.1022.f1     Mar 14 2026 09:12 AM    Automatic
192.168.40.22    0100.1b0c.9e41.07     Mar 14 2026 09:15 AM    Automatic

R1# show ip dhcp pool OFICINA
Pool OFICINA :
 Total addresses                : 254
 Leased addresses               : 2
 Excluded addresses             : 20`;
  rogue = `C:\\> ipconfig /all

   Dirección IPv4. . . . . . . . . . : 192.168.0.103
   Máscara de subred . . . . . . . . : 255.255.255.0
   Puerta de enlace predeterminada . : 192.168.0.1
   Servidor DHCP . . . . . . . . . . : 192.168.0.1     # el oficial es 192.168.40.1`;
}
