import { Component } from '@angular/core';
import { KIT, Bar } from '../ui/kit';

@Component({ selector: 'page-64-bytes', imports: [KIT], templateUrl: './por-que-64-bytes.html' })
export class Page {
  alcance: Bar[] = [
    { n: '10 Mbps', v: 5120, t: '5120 m' },
    { n: '100 Mbps', v: 512, t: '512 m' },
    { n: '1 Gbps', v: 51.2, t: '51 m' },
  ];
  puerto = `S3# show interfaces Fa0/5
FastEthernet0/5 is up, line protocol is up
  Half-duplex, 100Mb/s
  12 runts, 0 giants, 0 throttles
  4120 collisions
  311 late collision`;
}
