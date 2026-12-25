import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { DottedLab } from '../labs/dotted-lab';
import { ValidLab } from '../labs/valid-lab';

@Component({ selector: 'page-octetos', imports: [KIT, DottedLab, ValidLab], templateUrl: './octetos-y-notacion-decimal.html' })
export class Page {}
