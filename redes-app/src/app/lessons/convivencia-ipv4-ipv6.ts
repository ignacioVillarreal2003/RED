import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { BridgeLab } from '../labs/bridge-lab';
import { DualLab } from '../labs/dual-lab';

@Component({ selector: 'page-convivencia-ipv4-ipv6', imports: [KIT, BridgeLab, DualLab], templateUrl: './convivencia-ipv4-ipv6.html' })
export class Page {}
