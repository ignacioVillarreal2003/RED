import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { LeaseMatchLab } from '../labs/lease-match-lab';

@Component({ selector: 'page-direccion-no-corresponde', imports: [KIT, LeaseMatchLab], templateUrl: './una-direccion-que-no-corresponde.html' })
export class Page {
  renovar = `C:\\> ipconfig /all
C:\\> ipconfig /release
C:\\> ipconfig /renew`;
}
