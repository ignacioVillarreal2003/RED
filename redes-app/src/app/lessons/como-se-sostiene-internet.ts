import { Component } from '@angular/core';
import { KIT, NetLink, NetNode, NetZone } from '../ui/kit';

@Component({ selector: 'page-como-se-sostiene', imports: [KIT], templateUrl: './como-se-sostiene-internet.html' })
export class Page {
  nodes: NetNode[] = [
    { id: 't1', icon: 'cloud', label: 'Operador global A', x: 32, y: 14, info: 'Tiene cables entre continentes. Intercambia tráfico con los demás operadores globales sin pagar, porque se necesitan mutuamente.' },
    { id: 't2', icon: 'cloud', label: 'Operador global B', x: 68, y: 14, info: 'Su par. Entre los dos llegan a toda Internet.' },
    { id: 'a', icon: 'isp', label: 'ISP Norte', x: 16, y: 50, info: 'Le paga al operador A para alcanzar el resto del mundo. Eso se llama tránsito.' },
    { id: 'x', icon: 'switch', label: 'IXP', x: 50, y: 50, info: 'Punto de intercambio. En el fondo es un gran switch al que se conectan muchas redes de una misma ciudad.' },
    { id: 'b', icon: 'isp', label: 'ISP Sur', x: 84, y: 50, info: 'Compra tránsito a B y, además, se conecta al punto de intercambio.' },
    { id: 'ha', icon: 'house', label: 'Casa de Ana', x: 16, y: 86, info: 'Cliente del ISP Norte. Si llama a Beto, su tráfico pasa por el IXP y no sale de la ciudad.' },
    { id: 'c', icon: 'server', label: 'CDN', x: 50, y: 86, info: 'Guarda copias de videos y páginas dentro de la ciudad.' },
    { id: 'hb', icon: 'house', label: 'Casa de Beto', x: 84, y: 86, info: 'Cliente del ISP Sur.' },
  ];
  links: NetLink[] = [{ a: 't1', b: 't2', kind: 'fibra' }, { a: 'a', b: 't1', kind: 'wan', label: 'tránsito' }, { a: 'b', b: 't2', kind: 'wan', label: 'tránsito' }, { a: 'a', b: 'x', label: 'peering' }, { a: 'x', b: 'b', label: 'peering' }, { a: 'x', b: 'c' }, { a: 'ha', b: 'a' }, { a: 'hb', b: 'b' }];
  corp: NetNode[] = [
    { id: 'c1', icon: 'router', label: 'Núcleo 1', x: 34, y: 14, info: 'Mueve tráfico entre los edificios lo más rápido posible. No aplica filtros ni conecta usuarios.' },
    { id: 'c2', icon: 'router', label: 'Núcleo 2', x: 66, y: 14, info: 'Copia del primero. Si uno falla, el otro alcanza.' },
    { id: 'd1', icon: 'switch', label: 'Distribución 1', x: 34, y: 50, info: 'Reúne los switches de un edificio, enruta entre sus redes y aplica las reglas.' },
    { id: 'd2', icon: 'switch', label: 'Distribución 2', x: 66, y: 50, info: 'Par del anterior. Cada switch de acceso se conecta a los dos.' },
    { id: 'a1', icon: 'switch', label: 'Acceso 1', x: 22, y: 86, info: 'Aquí se enchufan los usuarios, los teléfonos y los puntos de acceso.' },
    { id: 'a2', icon: 'switch', label: 'Acceso 2', x: 78, y: 86, info: 'Si falla, solo afecta a los usuarios de su piso.' },
  ];
  corpLinks: NetLink[] = [{ a: 'c1', b: 'c2', kind: 'fibra' }, { a: 'c1', b: 'd1', kind: 'fibra' }, { a: 'c1', b: 'd2', kind: 'fibra' }, { a: 'c2', b: 'd1', kind: 'fibra' }, { a: 'c2', b: 'd2', kind: 'fibra' }, { a: 'd1', b: 'a1' }, { a: 'd1', b: 'a2' }, { a: 'd2', b: 'a1' }, { a: 'd2', b: 'a2' }];
  zones: NetZone[] = [];
}
