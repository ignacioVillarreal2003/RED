import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { SockLab } from '../labs/sock-lab';
import { NetstatLab } from '../labs/netstat-lab';

@Component({ selector: 'page-sockets-y-netstat', imports: [KIT, SockLab, NetstatLab], templateUrl: './sockets-y-netstat.html' })
export class Page {}
