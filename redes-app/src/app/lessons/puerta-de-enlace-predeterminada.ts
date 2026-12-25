import { Component } from '@angular/core';
import { KIT, Actor, Msg } from '../ui/kit';
import { GateLab } from '../labs/gate-lab';

@Component({ selector: 'page-puerta-de-enlace-predeterminada', imports: [KIT, GateLab], templateUrl: './puerta-de-enlace-predeterminada.html' })
export class Page {
  actors: Actor[] = [{ label: 'PC', icon: 'pc' }, { label: 'Router', icon: 'router' }, { label: 'Servidor', icon: 'server' }];
  msgs: Msg[] = [
    { from: 0, to: 0, label: '¿Es de mi red?', text: 'La PC es 192.168.1.15 y el servidor, 210.100.5.5. No comparten la parte de red, así que irá por la puerta de enlace.' },
    { from: 0, to: 1, label: '¿Quién es 192.168.1.1?', text: 'Consulta ARP. Es una difusión: la reciben todos los equipos de la red local.' },
    { from: 1, to: 0, label: 'Yo, y esta es mi MAC', text: 'Solo contesta el router. La PC guarda el dato en su caché ARP.' },
    { from: 0, to: 1, label: 'Trama para el router', text: 'La trama lleva la MAC del router. El paquete que va adentro lleva la IP del servidor.' },
    { from: 1, to: 2, label: 'Reenvío', text: 'El router quita esa trama, elige el camino y envía el paquete en una nueva.' },
  ];
  code = 'C:\\> ipconfig\n   Dirección IPv4. . . . . . . . . : 192.168.1.15\n   Máscara de subred . . . . . . . : 255.255.255.0\n   Puerta de enlace predeterminada : 192.168.1.1\n\nC:\\> ping 192.168.1.1\nRespuesta desde 192.168.1.1: bytes=32 tiempo=1ms TTL=64\n\nC:\\> arp -a\n  Dirección de Internet   Dirección física      Tipo\n  192.168.1.1             00-00-5e-00-53-f1     dinámico';
}
