import { Component } from '@angular/core';
import { KIT } from '../ui/kit';

@Component({ selector: 'page-casos-nd', imports: [KIT], templateUrl: './casos-vecinos-que-no-contestan.html' })
export class Page {
  icmp = `C:\\Users\\musa> netsh interface ipv6 show neighbors "Ethernet"

Internet Address                              Physical Address   Type
--------------------------------------------  -----------------  -----------
fe80::1                                       00-00-00-00-00-00  Unreachable
2001:db8:50:11::30                            00-17-c8-2a-00-30  Reachable`;
  prefijo = `C:\\Users\\ana> netsh interface ipv6 show neighbors "Ethernet"

Internet Address                              Physical Address   Type
--------------------------------------------  -----------------  -----------
2001:db8:50:100::5                            00-00-00-00-00-00  Unreachable
2001:db8:50:61::10                            00-00-00-00-00-00  Unreachable
2001:db8:50:11::30                            00-17-c8-2a-00-30  Reachable
fe80::1                                       70-79-b3-92-36-40  Reachable (Router)`;
  fija = `R1# show ipv6 neighbors
IPv6 Address                              Age Link-layer Addr State Interface
2001:DB8:50:100::5                          - 0050.56a1.0005  REACH Gi0/0/1
FE80::250:56FF:FEA1:77                      0 0050.56a1.0077  REACH Gi0/0/1

R1# show running-config | include neighbor
ipv6 neighbor 2001:DB8:50:100::5 GigabitEthernet0/0/1 0050.56a1.0005`;
  barrido = `R1# show ipv6 neighbors
IPv6 Address                              Age Link-layer Addr State Interface
2001:DB8:50:11::21                          0 5c60.ba10.0021  REACH Gi0/0/0
2001:DB8:50:11::1:4A0                       0 -               INCMP Gi0/0/0
2001:DB8:50:11::1:4A1                       0 -               INCMP Gi0/0/0
2001:DB8:50:11::1:4A2                       0 -               INCMP Gi0/0/0
2001:DB8:50:11::1:4A3                       0 -               INCMP Gi0/0/0
 --More--`;
}
