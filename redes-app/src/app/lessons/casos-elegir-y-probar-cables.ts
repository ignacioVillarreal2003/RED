import { Component } from '@angular/core';
import { KIT } from '../ui/kit';

@Component({ selector: 'page-casos-cables', imports: [KIT], templateUrl: './casos-elegir-y-probar-cables.html' })
export class Page {
  wiremap = `Cable A        Cable B        Cable C
1 --- 1        1 --- 1        1 --- 1
2 --- 2        2 --- 2        2 --- 2
3 --- 3        3 --- 6        3 --- 3
4 --- 4        4 --- 4        4 -x-
5 --- 5        5 --- 5        5 --- 5
6 --- 6        6 --- 3        6 --- 6
7 --- 7        7 --- 7        7 --- 7
8 --- 8        8 --- 8        8 --- 8`;
  iface = `Switch# show interfaces GigabitEthernet0/7 status

Port      Name      Status       Vlan   Duplex  Speed  Type
Gi0/7     Diseno    connected    1      a-full  a-100  10/100/1000BaseTX`;
}
