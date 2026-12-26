import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { FilterChainLab } from '../labs/filter-chain-lab';

@Component({ selector: 'page-ping-si-pagina-no', imports: [KIT, FilterChainLab], templateUrl: './responde-al-ping-y-no-abre.html' })
export class Page {
  prueba = `PS C:\\> Test-NetConnection 10.50.99.10 -Port 443

RemoteAddress     : 10.50.99.10
RemotePort        : 443
PingSucceeded     : True
TcpTestSucceeded  : False`;
}
