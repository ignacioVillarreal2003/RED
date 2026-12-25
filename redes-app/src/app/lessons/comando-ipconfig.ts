import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { IpconfLab } from '../labs/ipconf-lab';
import { LeaseLab } from '../labs/lease-lab';

@Component({ selector: 'page-comando-ipconfig', imports: [KIT, IpconfLab, LeaseLab], templateUrl: './comando-ipconfig.html' })
export class Page {}
