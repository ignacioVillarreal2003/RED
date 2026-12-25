import { Component } from '@angular/core';
import { KIT } from '../ui/kit';

@Component({ selector: 'page-casos-switch', imports: [KIT], templateUrl: './casos-en-la-consola-del-switch.html' })
export class Page {
  mac1 = `Central# show mac address-table address 3c84.6a10.22f1

Vlan    Mac Address       Type        Ports
----    --------------    --------    -----
  10    3c84.6a10.22f1    DYNAMIC     Gi0/24

Central# show cdp neighbors GigabitEthernet0/24

Device ID     Local Intrfce    Capability    Platform    Port ID
Piso2         Gig 0/24         S I           WS-C2960    Gig 0/1`;
  mac2 = `Piso2# show mac address-table address 3c84.6a10.22f1

Vlan    Mac Address       Type        Ports
----    --------------    --------    -----
  10    3c84.6a10.22f1    DYNAMIC     Fa0/13`;
  err = `Switch# show interfaces FastEthernet0/5

FastEthernet0/5 is up, line protocol is up (connected)
  Half-duplex, 100Mb/s, media type is 10/100BaseTX
     184220 packets input, 91822011 bytes, 0 no buffer
     0 runts, 0 giants, 0 throttles
     3 input errors, 3 CRC, 0 frame
     201877 packets output, 120044310 bytes
     6121 output errors, 4410 collisions, 0 interface resets
     0 babbles, 1711 late collision, 0 deferred`;
  vlan = `Switch(config)# vlan 10
Switch(config-vlan)# name Ventas
Switch(config-vlan)# vlan 20
Switch(config-vlan)# name Caja
Switch(config-vlan)# exit

Switch(config)# interface range FastEthernet0/1 - 8
Switch(config-if-range)# switchport mode access
Switch(config-if-range)# switchport access vlan 10

Switch(config-if-range)# interface range FastEthernet0/9 - 12
Switch(config-if-range)# switchport mode access
Switch(config-if-range)# switchport access vlan 20

Switch(config-if-range)# interface GigabitEthernet0/1
Switch(config-if)# switchport mode trunk
Switch(config-if)# switchport trunk allowed vlan 10,20`;
  brief = `Switch# show vlan brief

VLAN Name                 Status    Ports
---- -------------------- --------- -------------------------------
1    default              active    Fa0/13, Fa0/14, Fa0/15, Fa0/16
                                    Gi0/2
10   Ventas               active    Fa0/1, Fa0/2, Fa0/3, Fa0/4
                                    Fa0/5, Fa0/6, Fa0/7, Fa0/8
20   Caja                 active    Fa0/9, Fa0/10, Fa0/11, Fa0/12`;
  hex = `ff ff ff ff ff ff  3c 84 6a 10 22 f1  08 06  00 01 08 00 ...`;
}
