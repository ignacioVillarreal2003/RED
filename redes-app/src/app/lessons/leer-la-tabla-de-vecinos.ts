import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { NdReadLab } from '../labs/nd-read-lab';

@Component({ selector: 'page-nd-leer', imports: [KIT, NdReadLab], templateUrl: './leer-la-tabla-de-vecinos.html' })
export class Page {
  win = `C:\\Users\\halimah> netsh interface ipv6 show neighbors "Ethernet"

Internet Address                              Physical Address   Type
--------------------------------------------  -----------------  -----------
2001:db8:50:11::22                            a4-bb-6d-20-00-22  Reachable
2001:db8:50:11::30                            00-17-c8-2a-00-30  Stale
2001:db8:50:11::66                            00-00-00-00-00-00  Unreachable
fe80::1                                       70-79-b3-92-36-40  Reachable (Router)
ff02::1                                       33-33-00-00-00-01  Permanent
ff02::1:ff00:22                               33-33-ff-00-00-22  Permanent`;
  lin = `$ ip -6 neigh
2001:db8:50:11::22 dev eth0 lladdr a4:bb:6d:20:00:22 REACHABLE
fe80::1 dev eth0 lladdr 70:79:b3:92:36:40 router STALE
2001:db8:50:11::66 dev eth0 FAILED`;
}
