import { Component } from '@angular/core';
import { Bar, KIT } from '../ui/kit';
import { PeelLab } from '../labs/peel-lab';
import { ModeLab } from '../labs/mode-lab';

@Component({ selector: 'page-fibra', imports: [KIT, PeelLab, ModeLab], templateUrl: './cable-de-fibra-optica.html' })
export class Page {
  micras: Bar[] = [{ n: 'Núcleo monomodo', v: 9, t: '9 micras' }, { n: 'Núcleo multimodo', v: 50, t: '50 micras' }, { n: 'Un cabello', v: 75, t: 'Unas 75 micras' }, { n: 'Fibra sin recubrir', v: 125, t: '125 micras' }];
}
