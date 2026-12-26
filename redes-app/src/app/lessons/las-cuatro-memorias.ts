import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { FourMemLab } from '../labs/four-mem-lab';

@Component({ selector: 'page-cuatro-memorias', imports: [KIT, FourMemLab], templateUrl: './las-cuatro-memorias.html' })
export class Page {
  guardar = `R9# copy running-config startup-config
Destination filename [startup-config]?
Building configuration...
[OK]`;
}
