import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { ToolboxLab } from '../labs/toolbox-lab';
import { TracertLab } from '../labs/tracert-lab';

@Component({ selector: 'page-utilidades-de-red', imports: [KIT, ToolboxLab, TracertLab], templateUrl: './utilidades-de-red.html' })
export class Page {}
