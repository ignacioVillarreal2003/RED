import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { DoraLab } from '../labs/dora-lab';
import { RenewLab } from '../labs/renew-lab';

@Component({ selector: 'page-los-mensajes-de-dhcp', imports: [KIT, DoraLab, RenewLab], templateUrl: './los-mensajes-de-dhcp.html' })
export class Page {}
