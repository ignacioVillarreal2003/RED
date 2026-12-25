import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { ListenLab } from '../labs/listen-lab';
import { PortnumLab } from '../labs/portnum-lab';

@Component({ selector: 'page-numeros-de-puerto', imports: [KIT, ListenLab, PortnumLab], templateUrl: './numeros-de-puerto.html' })
export class Page {}
