import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { TransLab } from '../labs/trans-lab';
import { NatpoolLab } from '../labs/natpool-lab';

@Component({ selector: 'page-traduccion-de-direcciones-nat', imports: [KIT, TransLab, NatpoolLab], templateUrl: './traduccion-de-direcciones-nat.html' })
export class Page {
  code = 'interface GigabitEthernet0/0\n ip address 192.168.1.1 255.255.255.0\n ip nat inside\ninterface GigabitEthernet0/1\n ip address dhcp\n ip nat outside\naccess-list 1 permit 192.168.1.0 0.0.0.255\nip nat inside source list 1 interface GigabitEthernet0/1 overload';
}
