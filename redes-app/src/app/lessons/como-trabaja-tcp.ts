import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { OrderLab } from '../labs/order-lab';
import { WindowLab } from '../labs/window-lab';

@Component({ selector: 'page-como-trabaja-tcp', imports: [KIT, OrderLab, WindowLab], templateUrl: './como-trabaja-tcp.html' })
export class Page {}
