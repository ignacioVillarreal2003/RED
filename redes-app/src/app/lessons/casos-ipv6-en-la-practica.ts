import { Component } from '@angular/core';
import { KIT } from '../ui/kit';

@Component({ selector: 'page-casos-ipv6', imports: [KIT], templateUrl: './casos-ipv6-en-la-practica.html' })
export class Page {
  ip = `Adaptador de Ethernet:
   Dirección IPv6 . . . . . . . . . . : 2001:db8:a:20:91c4:7e2b:5d3a:e80f
   Dirección IPv6 temporal. . . . . . : 2001:db8:a:20:4df1:c02:88ab:1c37
   Vínculo: dirección IPv6 local. . . : fe80::91c4:7e2b:5d3a:e80f%12
   Dirección IPv4. . . . . . . . . . . : 192.168.20.34
   Máscara de subred . . . . . . . . . : 255.255.255.0
   Puerta de enlace predeterminada . . : fe80::1%12
                                         192.168.20.1`;
  cfg = `R1(config)# ipv6 unicast-routing

R1(config)# interface GigabitEthernet0/0
R1(config-if)# ipv6 address 2001:db8:a:20::1/64
R1(config-if)# ipv6 address fe80::1 link-local
R1(config-if)# no shutdown
R1(config-if)# end

R1# show ipv6 interface brief
GigabitEthernet0/0     [up/up]
    FE80::1
    2001:DB8:A:20::1`;
  pings = `C:\\> ping ::1                             # 1. ¿funciona IPv6 en este equipo?
Respuesta desde ::1: tiempo<1m

C:\\> ping fe80::1%12                      # 2. ¿llego al router?
Respuesta desde fe80::1%12: tiempo=1ms

C:\\> ping 2001:db8:ffff::53               # 3. ¿llego a otra red?
Tiempo de espera agotado para esta solicitud.

C:\\> netsh interface ipv6 show neighbors  # equivale a arp -a
Dirección de Internet          Dirección física      Tipo
fe80::1                        00-1b-0c-9e-41-07     Accesible (enrutador)`;
}
