import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { StaticBuildLab } from '../labs/static-build-lab';

@Component({ selector: 'page-static-build-203', imports: [KIT, StaticBuildLab], templateUrl: './rutas-estaticas-paso-a-paso.html' })
export class Page {
  parts = [
    { t: 'ip route', n: 'La orden', d: 'Agrega una ruta estática. Con no adelante, la quita.', w: 2 },
    { t: '10.61.0.0', n: 'La red remota', d: 'La dirección de la red adonde se quiere llegar, no la de un equipo.', w: 2.4 },
    { t: '255.255.255.0', n: 'Su máscara', d: 'Qué tamaño tiene esa red. En esta orden se usa la máscara normal, no la comodín.', w: 3 },
    { t: '10.69.1.2', n: 'El siguiente salto', d: 'La dirección del router vecino, en el enlace que comparten. No es una dirección propia ni la del destino final.', w: 2.4 },
  ];
  cfg = `R1(config)# ip route 10.61.0.0 255.255.255.0 10.69.1.2
R1(config)# end
R1# show ip route static
      10.0.0.0/8 is variably subnetted, 7 subnets, 3 masks
S        10.61.0.0/24 [1/0] via 10.69.1.2`;
  cambio = `R1(config)#    no ip route 10.61.0.0 255.255.255.0 10.69.1.2
R1(config)#    ip route 10.61.0.0 255.255.255.0 10.69.2.2
KANO(config)#  ip route 10.61.0.0 255.255.255.0 10.69.9.1
LAGOS(config)# ip route 10.50.11.0 255.255.255.0 10.69.9.2`;
}
