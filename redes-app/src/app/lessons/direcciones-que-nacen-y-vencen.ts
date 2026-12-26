import { Component } from '@angular/core';
import { KIT } from '../ui/kit';

@Component({ selector: 'page-vida-direcciones', imports: [KIT], templateUrl: './direcciones-que-nacen-y-vencen.html' })
export class Page {
  win = `C:\\Users\\halimah> netsh interface ipv6 show addresses "Ethernet"

Addr Type  DAD State   Valid Life Pref. Life Address
---------  ----------- ---------- ---------- ------------------------
Temporary  Preferred    6d21h4m1s   21h4m1s  2001:db8:50:11:a19c:3e07:55d2:8b40
Temporary  Deprecated   5d20h58m9s       0s  2001:db8:50:11:68f1:d2b3:904e:17ac
Public     Preferred  29d23h58m2s 6d23h58m2s 2001:db8:50:11:50a5:8a35:a5bb:66e1
Other      Preferred     infinite   infinite fe80::50a5:8a35:a5bb:66e1%12`;
  dup = `%IPV6_ND-4-DUPLICATE: Duplicate address 2001:DB8:50:11::1 on GigabitEthernet0/0/0

R1# show ipv6 interface gigabitethernet 0/0/0 | include 2001
    2001:DB8:50:11::1, subnet is 2001:DB8:50:11::/64 [DUP]`;
}
