import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { PowerOnLab } from '../labs/power-on-lab';

@Component({ selector: 'page-encender-switch', imports: [KIT, PowerOnLab], templateUrl: './encender-un-switch.html' })
export class Page {
  consola = `         --- System Configuration Dialog ---

Would you like to enter the initial configuration dialog? [yes/no]: no

Press RETURN to get started!

Switch>`;
}
