import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { LinkReachLab } from '../labs/link-reach-lab';

@Component({ selector: 'page-link-reach', imports: [KIT, LinkReachLab], templateUrl: './la-direccion-de-enlace-local.html' })
export class Page {
  zona = `C:\\Users\\halimah> ping fe80::1%12

Pinging fe80::1%12 with 32 bytes of data:
Reply from fe80::1%12: time<1ms
Reply from fe80::1%12: time<1ms`;
}
