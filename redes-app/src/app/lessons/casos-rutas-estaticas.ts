import { Component } from '@angular/core';
import { KIT, NetLink, NetNode } from '../ui/kit';

@Component({ selector: 'page-casos-rutas', imports: [KIT], templateUrl: './casos-rutas-estaticas.html' })
export class Page {
  nodes: NetNode[] = [
    { id: 'a', icon: 'pc', label: 'PC A', x: 8, y: 50, info: '192.168.1.10/24, puerta de enlace 192.168.1.1.' },
    { id: 'r1', icon: 'router', label: 'R1', x: 34, y: 50, info: 'G0/0: 192.168.1.1/24. G0/1: 10.0.12.1/30.' },
    { id: 'r2', icon: 'router', label: 'R2', x: 66, y: 50, info: 'G0/0: 192.168.2.1/24. G0/1: 10.0.12.2/30.' },
    { id: 'b', icon: 'server', label: 'Servidor B', x: 92, y: 50, info: '192.168.2.20/24, puerta de enlace 192.168.2.1.' },
  ];
  links: NetLink[] = [{ a: 'a', b: 'r1', label: '192.168.1.0/24' }, { a: 'r1', b: 'r2', kind: 'fibra', label: '10.0.12.0/30' }, { a: 'r2', b: 'b', label: '192.168.2.0/24' }];
  cfg = `R1(config)# ip route 192.168.2.0 255.255.255.0 10.0.12.2

R2(config)# ip route 192.168.1.0 255.255.255.0 10.0.12.1`;
  tab = `R1# show ip route

C     10.0.12.0/30 is directly connected, GigabitEthernet0/1
L     10.0.12.1/32 is directly connected, GigabitEthernet0/1
C     192.168.1.0/24 is directly connected, GigabitEthernet0/0
L     192.168.1.1/32 is directly connected, GigabitEthernet0/0
S     192.168.2.0/24 [1/0] via 10.0.12.2`;
  miss = `R1# ping 192.168.2.20
!!!!!
Success rate is 100 percent (5/5)

R1# ping 192.168.2.20 source 192.168.1.1
.....
Success rate is 0 percent (0/5)`;
  stick = `R1(config)# interface GigabitEthernet0/0
R1(config-if)# no shutdown

R1(config-if)# interface GigabitEthernet0/0.10
R1(config-subif)# encapsulation dot1Q 10
R1(config-subif)# ip address 192.168.10.1 255.255.255.0

R1(config-subif)# interface GigabitEthernet0/0.20
R1(config-subif)# encapsulation dot1Q 20
R1(config-subif)# ip address 192.168.20.1 255.255.255.0`;
}
