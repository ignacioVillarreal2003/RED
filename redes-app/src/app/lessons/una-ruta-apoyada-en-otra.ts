import { Component } from '@angular/core';
import { KIT } from '../ui/kit';

@Component({ selector: 'page-ruta-recursiva', imports: [KIT], templateUrl: './una-ruta-apoyada-en-otra.html' })
export class Page {
  dos = `S    10.61.0.0/24 [1/0] via 10.69.1.2                        <- 1. ¿Y dónde está 10.69.1.2?
C    10.69.1.0/30 is directly connected, GigabitEthernet0/0/1  <- 2. Aquí. Sale por Gi0/0/1`;
  arp = `R7(config)# ip route 0.0.0.0 0.0.0.0 GigabitEthernet0/0/0

R7# show ip arp
Address          Hardware Addr     Interface
8.8.8.8          00aa.7777.0001    GigabitEthernet0/0/0
198.51.100.10    00aa.7777.0001    GigabitEthernet0/0/0
203.0.113.77     00aa.7777.0001    GigabitEthernet0/0/0
   (y 4112 más, todas con la misma MAC)`;
  ancha = `S    10.0.0.0/8   [1/0] via 10.69.2.2       por Kano
S    10.61.0.0/24 [1/0] via 10.69.1.2       por el enlace directo
C    10.69.1.0/30 connected, Gi0/0/1        <- desaparece al cortarse el cable
C    10.69.2.0/30 connected, Gi0/0/2`;
  full = `ip route 10.61.0.0 255.255.255.0 GigabitEthernet0/0/1 10.69.1.2`;
}
