import { Component } from '@angular/core';
import { KIT } from '../ui/kit';

@Component({ selector: 'page-casos-sede-v6', imports: [KIT], templateUrl: './casos-ipv6-llega-a-la-sede.html' })
export class Page {
  mudo = `R1# show ipv6 interface gigabitethernet 0/0/1
GigabitEthernet0/0/1 is up, line protocol is up
  IPv6 is enabled, link-local address is FE80::1
  Global unicast address(es):
    2001:DB8:50:100::1, subnet is 2001:DB8:50:100::/64
  Joined group address(es):
    FF02::1
    FF02::1:FF00:1`;
  dns = `R1# show running-config interface gigabitethernet 0/0/0
interface GigabitEthernet0/0/0
 ipv6 address FE80::1 link-local
 ipv6 address 2001:DB8:50:11::1/64
 ipv6 nd other-config-flag`;
  arreglo = `R1(config)# interface gigabitethernet 0/0/0
R1(config-if)# ipv6 nd ra dns server 2001:db8:50:100::53`;
  intruso = `C:\\Users\\musa> ipconfig

   IPv6 Address. . . . . . . . . . . : 2001:db8:50:11:9c02:71e4:3bd8:5a16
   IPv6 Address. . . . . . . . . . . : fd12:3456:789a:1:9c02:71e4:3bd8:5a16
   Link-local IPv6 Address . . . . . : fe80::9c02:71e4:3bd8:5a16%12
   Default Gateway . . . . . . . . . : fe80::1%12
                                       fe80::a6b1:c1ff:fe20:9d04%12`;
  dos = `C:\\Users\\ana> netsh interface ipv6 show addresses "Ethernet"

Addr Type  DAD State   Valid Life Pref. Life Address
---------  ----------- ---------- ---------- ------------------------
Public     Preferred  29d22h11m0s 6d22h11m0s 2001:db8:40:11:d84e:20c7:6f93:b15a
Public     Preferred  29d23h59m0s 6d23h59m0s 2001:db8:50:11:d84e:20c7:6f93:b15a`;
  retiro = `R1(config-if)# ipv6 nd prefix 2001:db8:40:11::/64 7200 0`;
}
