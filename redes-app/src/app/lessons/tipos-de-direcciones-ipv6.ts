import { Component } from '@angular/core';
import { Actor, KIT, Msg, Part } from '../ui/kit';

@Component({ selector: 'page-tipos-ipv6', imports: [KIT], templateUrl: './tipos-de-direcciones-ipv6.html' })
export class Page {
  gua: Part[] = [
    { t: '2001:db8:a', n: 'Prefijo global, 48 bits', d: 'Lo entrega el proveedor a toda la organización.', w: 3, c: 1 },
    { t: '20', n: 'Subred, 16 bits', d: 'La elige quien administra la red. Con un hexteto completo hay 65 536 subredes.', w: 1, c: 2 },
    { t: '3e84:6aff:fe10:22f1', n: 'Identificador de interfaz, 64 bits', d: 'Distingue a cada equipo. Aquí se formó a partir de su dirección MAC.', w: 4, c: 3 },
  ];
  actors: Actor[] = [{ label: 'Equipo nuevo', icon: 'laptop' }, { label: 'Router', icon: 'router' }];
  msgs: Msg[] = [
    { from: 0, to: 0, label: 'Crea su enlace local', text: 'Al conectarse, el equipo forma solo una dirección fe80. Ya puede hablar con sus vecinos.' },
    { from: 0, to: 1, label: '¿Hay un router? (RS)', text: 'Pregunta a ff02::2, el grupo de todos los routers. No hace falta molestar a los demás equipos.' },
    { from: 1, to: 0, label: 'Anuncio (RA)', text: 'El router informa el prefijo de la red, por ejemplo 2001:db8:a:20::/64, y que él es la puerta de enlace.' },
    { from: 0, to: 0, label: 'Forma su dirección', text: 'Une el prefijo recibido con un identificador propio de 64 bits.' },
    { from: 0, to: 0, label: '¿Alguien la usa? (DAD)', text: 'Pregunta en la red por su propia dirección. Si nadie contesta, la empieza a usar. Nadie tuvo que asignársela.' },
  ];
  eui = `MAC:                3c : 84 : 6a       :       10 : 22 : f1
1. Partir al medio  3c   84   6a   ff   fe   10   22   f1
2. Cambiar un bit   3e   84   6a   ff   fe   10   22   f1
                    # 3c = 0011 1100  ->  0011 1110 = 3e
Resultado:          3e84:6aff:fe10:22f1`;
}
