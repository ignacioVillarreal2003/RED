import { Component } from '@angular/core';
import { KIT } from '../ui/kit';

@Component({ selector: 'page-casos-direcciones', imports: [KIT], templateUrl: './casos-configurar-direcciones.html' })
export class Page {
  win = `# PowerShell, como administrador
New-NetIPAddress -InterfaceAlias "Ethernet" -IPAddress 192.168.30.70 -PrefixLength 26 -DefaultGateway 192.168.30.65
Set-DnsClientServerAddress -InterfaceAlias "Ethernet" -ServerAddresses 192.168.30.66

# Comprobar
Get-NetIPConfiguration -InterfaceAlias "Ethernet"`;
  linux = `$ sudo ip address add 192.168.30.71/26 dev eth0
$ sudo ip link set eth0 up
$ sudo ip route add default via 192.168.30.65

$ ip -4 address show eth0
2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500
    inet 192.168.30.71/26 scope global eth0`;
  cisco = `Router> enable
Router# configure terminal
Router(config)# interface GigabitEthernet0/0
Router(config-if)# description Red de diseno
Router(config-if)# ip address 192.168.30.65 255.255.255.192
Router(config-if)# no shutdown
Router(config-if)# end

Router# show ip interface brief
Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     192.168.30.65   YES manual up                    up
GigabitEthernet0/1     unassigned      YES unset  administratively down down`;
}
