import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { LetterLab } from '../labs/letter-lab';
import { WrapLab } from '../labs/wrap-lab';
import { Ip6Lab } from '../labs/ip6-lab';

@Component({ selector: 'page-encapsulacion', imports: [KIT, LetterLab, WrapLab, Ip6Lab], templateUrl: './encapsulacion.html' })
export class Page {}
