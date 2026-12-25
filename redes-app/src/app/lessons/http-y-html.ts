import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { HtmlLab } from '../labs/html-lab';
import { HttpsLab } from '../labs/https-lab';

@Component({ selector: 'page-http-y-html', imports: [KIT, HtmlLab, HttpsLab], templateUrl: './http-y-html.html' })
export class Page {}
