import { Component } from '@angular/core';
import { KIT, NetNode, NetLink, NetStep, NetZone } from '../ui/kit';
import { NicLab } from '../labs/nic-lab';

@Component({ selector: 'page-difusion-ethernet', imports: [KIT, NicLab], templateUrl: './difusion-ethernet.html' })
export class Page {
  zones: NetZone[] = [{ label: 'Hasta aquí llega', x: 1, y: 2, w: 85, h: 96 }];
  nodes: NetNode[] = [
    { id: 'h1', icon: 'pc', label: 'H1', x: 10, y: 50, info: 'Envía la difusión. No recibe una copia, porque el switch no la devuelve por el mismo puerto.' },
    { id: 's', icon: 'switch', label: 'Switch', x: 34, y: 50, info: 'No necesita consultar su tabla: con esa dirección, siempre copia en todos los puertos.' },
    { id: 'h2', icon: 'pc', label: 'H2', x: 60, y: 20, info: 'La acepta y mira el contenido.' },
    { id: 'h3', icon: 'laptop', label: 'H3', x: 60, y: 80, info: 'También la acepta, aunque el contenido no le interese.' },
    { id: 'r', icon: 'router', label: 'Router', x: 77, y: 50, info: 'La recibe como un equipo más. No la reenvía.' },
    { id: 'o', icon: 'cloud', label: 'Otras redes', x: 94, y: 50, info: 'No se enteran de la difusión.' },
  ];
  links: NetLink[] = [{ a: 'h1', b: 's' }, { a: 's', b: 'h2' }, { a: 's', b: 'h3' }, { a: 's', b: 'r' }, { a: 'r', b: 'o', kind: 'wan' }];
  steps: NetStep[] = [
    { at: 'h1', title: 'H1 arma la trama', text: 'En la MAC de destino escribe FF-FF-FF-FF-FF-FF.' },
    { at: 's', title: 'El switch la copia', text: 'Sale por todos los puertos, menos por el de H1. El dibujo sigue una de las copias.' },
    { at: 'r', title: 'El router la recibe', text: 'H2 y H3 recibieron la suya al mismo tiempo. El router la procesa y no la reenvía: la difusión termina aquí.' },
  ];
  azones: NetZone[] = [{ label: 'Producción', x: 1, y: 2, w: 31, h: 60 }, { label: 'Ventas', x: 34.5, y: 2, w: 31, h: 60 }, { label: 'Marketing', x: 68, y: 2, w: 31, h: 60 }];
  areas: NetNode[] = [
    { id: 'p1', icon: 'pc', label: 'PC 1', x: 9, y: 21, info: 'Sus difusiones llegan a los dos switches de Producción y al router.' },
    { id: 'p2', icon: 'pc', label: 'PC 2', x: 24, y: 21, info: 'Recibe las difusiones de PC 1.' },
    { id: 'ps', icon: 'switch', label: 'Switches', x: 16.500, y: 47, info: 'Aunque sean varios, los switches conectados entre sí forman un solo dominio.' },
    { id: 'v1', icon: 'pc', label: 'PC 3', x: 42, y: 21, info: 'Una difusión suya se queda en Ventas.' },
    { id: 'v2', icon: 'pc', label: 'PC 4', x: 58, y: 21, info: 'Recibe las difusiones de PC 3.' },
    { id: 'vs', icon: 'switch', label: 'Switch', x: 50, y: 47, info: 'Propaga las difusiones de Ventas.' },
    { id: 'm1', icon: 'pc', label: 'PC 5', x: 76, y: 21, info: 'No recibe nada de lo que se difunde en las otras áreas.' },
    { id: 'm2', icon: 'pc', label: 'PC 6', x: 91, y: 21, info: 'Recibe las difusiones de PC 5.' },
    { id: 'ms', icon: 'switch', label: 'Switch', x: 83.500, y: 47, info: 'Propaga las difusiones de Marketing.' },
    { id: 'r', icon: 'router', label: 'Router', x: 50, y: 84, info: 'Una interfaz por área. Pasa lo que va de una a otra, pero no las difusiones.' },
  ];
  alinks: NetLink[] = [{ a: 'p1', b: 'ps' }, { a: 'p2', b: 'ps' }, { a: 'v1', b: 'vs' }, { a: 'v2', b: 'vs' }, { a: 'm1', b: 'ms' }, { a: 'm2', b: 'ms' }, { a: 'ps', b: 'r' }, { a: 'vs', b: 'r' }, { a: 'ms', b: 'r' }];
}
