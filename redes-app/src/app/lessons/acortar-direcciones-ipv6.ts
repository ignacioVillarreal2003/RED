import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { ZipLab } from '../labs/zip-lab';
import { GuessLab } from '../labs/guess-lab';

@Component({ selector: 'page-acortar-direcciones-ipv6', imports: [KIT, ZipLab, GuessLab], templateUrl: './acortar-direcciones-ipv6.html' })
export class Page {}
