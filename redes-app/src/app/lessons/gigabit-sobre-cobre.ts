import { Component } from '@angular/core';
import { Actor, KIT, Msg } from '../ui/kit';

@Component({ selector: 'page-gigabit-cobre', imports: [KIT], templateUrl: './gigabit-sobre-cobre.html' })
export class Page {
  actors: Actor[] = [{ label: 'PC', icon: 'pc' }, { label: 'Switch', icon: 'switch' }];
  msgs: Msg[] = [
    { from: 0, to: 1, label: 'Pulsos: admito 10, 100 y 1000', text: 'Antes de que haya enlace, cada puerto envía ráfagas de pulsos con la lista de lo que sabe hacer.' },
    { from: 1, to: 0, label: 'Pulsos: admito 10, 100 y 1000', text: 'El otro lado hace lo mismo, a la vez. No hay quien mande.' },
    { from: 0, to: 0, label: 'La mejor opción en común', text: 'Los dos aplican la misma tabla de prioridades y llegan solos a la misma respuesta: 1000 Mbps en dúplex completo.' },
    { from: 1, to: 0, label: 'Maestro y esclavo', text: 'En gigabit, un extremo marca el ritmo del reloj y el otro lo sigue. También se decide en esta etapa.' },
    { from: 0, to: 1, label: 'Entrenamiento de los cuatro pares', text: 'Cada lado envía una señal conocida y ajusta sus filtros al cable que tiene. Si un par no sirve, el enlace no llega a gigabit.' },
    { from: 1, to: 1, label: 'Enlace activo', text: 'Se enciende la luz. Todo el proceso tarda entre uno y tres segundos: es la pausa que notas al enchufar un cable.' },
  ];
  cont = `S1# show interfaces GigabitEthernet0/3

GigabitEthernet0/3 is up, line protocol is up (connected)
  Full-duplex, 1000Mb/s, media type is 10/100/1000BaseTX
     1284 input errors, 1284 CRC, 0 frame, 0 overrun, 0 ignored
     0 output errors, 0 collisions, 1 interface resets
     0 late collision`;
}
