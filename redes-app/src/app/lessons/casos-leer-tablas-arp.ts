import { Component } from '@angular/core';
import { KIT, NetLink, NetNode, NetStep } from '../ui/kit';

@Component({ selector: 'page-casos-arp', imports: [KIT], templateUrl: './casos-leer-tablas-arp.html' })
export class Page {
  nodes: NetNode[] = [
    { id: 'a', icon: 'laptop', label: 'A · 10.1.1.10', x: 9, y: 50 }, { id: 's1', icon: 'switch', label: 'Switch 1', x: 30, y: 50 },
    { id: 'r', icon: 'router', label: 'R1', x: 50, y: 50 }, { id: 's2', icon: 'switch', label: 'Switch 2', x: 70, y: 50 }, { id: 'b', icon: 'server', label: 'B · 10.2.2.20', x: 91, y: 50 },
  ];
  links: NetLink[] = [{ a: 'a', b: 's1' }, { a: 's1', b: 'r', label: '10.1.1.1' }, { a: 'r', b: 's2', label: '10.2.2.1' }, { a: 's2', b: 'b' }];
  steps: NetStep[] = [
    { at: 'a', title: 'A decide', text: '10.2.2.20 está en otra red. Necesita la MAC de su puerta de enlace, 10.1.1.1, y no la tiene.' },
    { at: 'r', title: 'Primera consulta ARP', text: 'A pregunta por difusión quién tiene la 10.1.1.1. R1 contesta con la MAC de esa interfaz.' },
    { at: 'r', title: 'Llega el paquete', text: 'R1 quita la trama, lee el destino y ve que 10.2.2.0 está conectada a su otra interfaz. No conoce la MAC de B.' },
    { at: 'b', title: 'Segunda consulta ARP', text: 'R1 pregunta en la otra red quién tiene la 10.2.2.20. B contesta.' },
    { at: 'b', title: 'Entrega', text: 'El paquete llega. B quiere responder y repite el proceso al revés, pero ahora las tablas ya tienen los datos.' },
  ];
  dup = `$ ping 192.168.1.40
64 bytes from 192.168.1.40: icmp_seq=1 ttl=128 time=0.8 ms
64 bytes from 192.168.1.40: icmp_seq=2 ttl=64  time=2.1 ms
64 bytes from 192.168.1.40: icmp_seq=3 ttl=128 time=0.7 ms

$ sudo arping -c 3 192.168.1.40
60 bytes from 3c:84:6a:10:22:f1 (192.168.1.40): index=0
60 bytes from b8:27:eb:44:0a:9c (192.168.1.40): index=1
60 bytes from 3c:84:6a:10:22:f1 (192.168.1.40): index=2`;
  poison = `C:\\> arp -a

Interfaz: 192.168.1.20 --- 0xb
  Dirección de Internet    Dirección física      Tipo
  192.168.1.1              9c-b6-d0-11-7e-52     dinámico
  192.168.1.35             9c-b6-d0-11-7e-52     dinámico
  192.168.1.50             70-85-c2-0a-91-3d     dinámico
  192.168.1.255            ff-ff-ff-ff-ff-ff     estático`;
  cap = `1  0.000  3c:84:6a:10:22:f1  ff:ff:ff:ff:ff:ff  ARP  Who has 192.168.1.1? Tell 192.168.1.20
2  1.001  3c:84:6a:10:22:f1  ff:ff:ff:ff:ff:ff  ARP  Who has 192.168.1.1? Tell 192.168.1.20
3  2.003  3c:84:6a:10:22:f1  ff:ff:ff:ff:ff:ff  ARP  Who has 192.168.1.1? Tell 192.168.1.20`;
}
