import { Component } from '@angular/core';
import { KIT } from '../ui/kit';

@Component({ selector: 'page-casos-abuja', imports: [KIT], templateUrl: './casos-la-sucursal-de-abuja.html' })
export class Page {
  inventario = `Computadoras de escritorio     22
Impresoras                      2
Teléfonos IP                   22   7 W cada uno
Puntos de acceso                3  25 W cada uno
Cámaras                         6  13 W cada una`;
  poe = `S9# show power inline
Available:370.0(w)  Used:307.0(w)  Remaining:63.0(w)`;
  puerto = `S9# show interfaces gigabitethernet 1/0/24 | include duplex|drops|collisions
  Half-duplex, 100Mb/s, media type is 10/100/1000BaseTX
  Total output drops: 48213
     0 output errors, 9127 collisions, 1 interface resets
     0 babbles, 3340 late collision, 0 deferred`;
  dif = `R9# show running-config | section router|route
ip route 0.0.0.0 0.0.0.0 10.69.63.1
ip route 10.64.0.0 255.255.0.0 10.69.64.2

R9# show startup-config | section router|route
ip route 0.0.0.0 0.0.0.0 10.69.63.1`;
  arranque = `System Bootstrap, Version 16.12
...
boot: cannot open "flash:isr4300-universalk9.17.bin"
rommon 1 > dir flash:
     isr4300-universalk9.16.bin`;
}
