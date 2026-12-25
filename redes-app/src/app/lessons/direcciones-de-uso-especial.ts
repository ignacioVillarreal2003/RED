import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { OctetLab } from '../labs/octet-lab';
import { PingLab } from '../labs/ping-lab';

@Component({ selector: 'page-direcciones-de-uso-especial', imports: [KIT, OctetLab, PingLab], templateUrl: './direcciones-de-uso-especial.html' })
export class Page {}
