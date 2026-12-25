import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { PlanLab } from '../labs/plan-lab';
import { PolicyLab } from '../labs/policy-lab';

@Component({ selector: 'page-por-que-segmentar', imports: [KIT, PlanLab, PolicyLab], templateUrl: './por-que-segmentar.html' })
export class Page {}
