import { Component } from '@angular/core';
import { Actor, KIT, Msg } from '../ui/kit';
import { ChoreLab } from '../labs/chore-lab';

@Component({ selector: 'page-chore-203', imports: [KIT, ChoreLab], templateUrl: './enrutamiento-dinamico.html' })
export class Page {
  actors: Actor[] = [{ label: 'R1', icon: 'router' }, { label: 'LAGOS', icon: 'router' }];
  msgs: Msg[] = [
    { from: 0, to: 1, label: 'Hola, soy R1', text: 'R1 envía un saludo por sus interfaces con OSPF, a un grupo de multidifusión. Lo repite cada 10 segundos.' },
    { from: 1, to: 0, label: 'Hola, te veo', text: 'LAGOS contesta e incluye a R1 en su lista. Si coinciden en el área y en los tiempos, son vecinos.' },
    { from: 0, to: 1, label: 'Estoy unido a 10.50.11.0/24', text: 'R1 describe sus enlaces y lo que cuesta cada uno. No dice «por aquí se llega»: dice «esto es lo que tengo».' },
    { from: 1, to: 0, label: 'Estoy unido a 10.61.0.0/24', text: 'LAGOS hace lo mismo. Ahora los dos tienen el mismo mapa.' },
    { from: 0, to: 1, label: 'Sigo aquí', text: 'Cada uno calculó sus rutas y las puso en la tabla. A partir de ahora casi todo es silencio: saludos, y una novedad cuando algo cambia.' },
  ];
  ospf = `R1(config)# router ospf 1
R1(config-router)# network 10.0.0.0 0.255.255.255 area 0`;
}
