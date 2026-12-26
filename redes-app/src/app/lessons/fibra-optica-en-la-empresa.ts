import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { ModeLab } from '../labs/mode-lab';
import { ReachLab } from '../labs/reach-lab';

@Component({ selector: 'page-fibra-empresa', imports: [KIT, ModeLab, ReachLab], templateUrl: './fibra-optica-en-la-empresa.html' })
export class Page {}
