import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { WanShapeLab } from '../labs/wan-shape-lab';

@Component({ selector: 'page-topo-wan', imports: [KIT, WanShapeLab], templateUrl: './topologias-de-wan.html' })
export class Page {}
