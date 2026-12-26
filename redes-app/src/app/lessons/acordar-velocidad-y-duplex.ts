import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { NegoLab } from '../labs/nego-lab';

@Component({ selector: 'page-acordar-duplex', imports: [KIT, NegoLab], templateUrl: './acordar-velocidad-y-duplex.html' })
export class Page {
  auto = `S9(config)# interface gigabitethernet 0/1
S9(config-if)# speed auto
S9(config-if)# duplex auto
S9(config-if)# mdix auto`;
}
