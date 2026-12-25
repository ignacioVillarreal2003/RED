import { Component } from '@angular/core';
import { KIT, NetLink, NetNode } from '../ui/kit';

@Component({ selector: 'page-casos-casa', imports: [KIT], templateUrl: './casos-la-red-de-una-casa.html' })
export class Page {
  nodes: NetNode[] = [
    { id: 'i', icon: 'modem', label: 'Módem óptico', x: 7, y: 50, info: 'Lo instala el proveedor. Entrega la conexión por un cable de red.' },
    { id: 'r', icon: 'router', label: 'Router', x: 30, y: 50, info: 'En la planta baja. Reparte direcciones con DHCP, de la 192.168.10.100 a la .199, y crea las redes Casa e Invitados.' },
    { id: 'ap', icon: 'ap', label: 'Punto de acceso', x: 58, y: 18, info: 'En el pasillo de arriba, por cable. Usa el mismo nombre y contraseña que el router, en otro canal. No reparte direcciones.' },
    { id: 't', icon: 'tv', label: 'Televisor', x: 58, y: 50, info: 'Por cable: no se mueve y consume mucho.' },
    { id: 'pc', icon: 'pc', label: 'PC de trabajo', x: 58, y: 84, info: 'Por cable, para que las videollamadas no dependan del aire.' },
    { id: 'm', icon: 'laptop', label: 'Portátiles', x: 90, y: 18, info: 'Se conectan por Wi-Fi al punto de acceso que tengan más cerca.' },
  ];
  links: NetLink[] = [{ a: 'i', b: 'r' }, { a: 'r', b: 'ap' }, { a: 'r', b: 't' }, { a: 'r', b: 'pc' }, { a: 'ap', b: 'm', kind: 'wifi' }];
  ipconfig = `C:\\> ipconfig

Adaptador de LAN inalámbrica Wi-Fi:
   Dirección IPv4. . . . . . . . . . : 192.168.0.23
   Máscara de subred . . . . . . . . : 255.255.255.0
   Puerta de enlace predeterminada . : 192.168.0.1

C:\\> tracert -d 203.0.113.50
  1     2 ms     1 ms     2 ms  192.168.0.1
  2     3 ms     3 ms     4 ms  192.168.1.1      # otra dirección privada
  3    11 ms    12 ms    11 ms  198.51.100.1`;
}
