import { Component } from '@angular/core';
import { Bar, KIT } from '../ui/kit';
import { NoiseReadLab } from '../labs/noise-read-lab';

@Component({ selector: 'page-atenuacion', imports: [KIT, NoiseReadLab], templateUrl: './atenuacion-e-interferencia.html' })
export class Page {
  db: Bar[] = [{ n: '0 dB', v: 100, t: '100 %' }, { n: '−3 dB', v: 50, t: '50 %' }, { n: '−6 dB', v: 25, t: '25 %' }, { n: '−10 dB', v: 10, t: '10 %' }, { n: '−20 dB', v: 1, t: '1 %' }];
}
