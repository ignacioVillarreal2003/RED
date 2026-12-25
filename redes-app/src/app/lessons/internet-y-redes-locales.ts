import { Component } from '@angular/core';
import { KIT, NetLink, NetNode, NetStep, Era, Part } from '../ui/kit';
import { LinksLab } from '../labs/links-lab';
import { PacketLab } from '../labs/packet-lab';

@Component({ selector: 'page-internet', imports: [KIT, LinksLab, PacketLab], templateUrl: './internet-y-redes-locales.html' })
export class Page {
  historia: Era[] = [
    { y: '1969', t: 'ARPANET', d: 'Cuatro centros de investigación de Estados Unidos conectan sus computadoras con una idea nueva: enviar los datos en paquetes.' },
    { y: '1983', t: 'TCP/IP', d: 'ARPANET adopta estos protocolos el 1 de enero. Desde entonces, redes con tecnologías diferentes pueden unirse y hablar un idioma común.' },
    { y: '1991', t: 'La Web', d: 'Tim Berners-Lee publica en el CERN un sistema de páginas con enlaces. La red deja de ser solo para especialistas.' },
    { y: '1997', t: 'Wi-Fi', d: 'Se aprueba el primer estándar 802.11. El último tramo ya no necesita un cable.' },
    { y: '2007', t: 'En el bolsillo', d: 'Los teléfonos con pantalla táctil y navegador completo llevan la red a cualquier lugar.' },
    { y: 'Hoy', t: 'Las cosas', d: 'Buena parte de lo que se conecta ya no lo usa una persona: son sensores, cámaras y máquinas.' },
  ];
  capas: Part[] = [
    { t: 'Ethernet o Wi-Fi', n: 'Trama', d: 'Lleva las direcciones físicas de los dos extremos del tramo actual. Se quita y se vuelve a escribir en cada salto.' },
    { t: 'IP', n: 'Paquete', d: 'Lleva la dirección IP de origen y la de destino. Los routers leen esta parte para elegir el camino.' },
    { t: 'TCP', n: 'Segmento', d: 'Numera los datos e indica el puerto del programa. Solo lo interpretan los dos extremos, y sirve para ordenar y pedir lo que falta.' },
    { t: 'HTTP: GET /menu', n: 'Mensaje de la aplicación', d: 'Lo que realmente quería decir el navegador. A los equipos del camino no les hace falta entenderlo.', w: 2 },
  ];
  nodes: NetNode[] = [
    { id: 'pc', icon: 'laptop', label: 'Tu portátil', x: 7, y: 25, info: 'Está en la red doméstica. No conoce el camino hasta el servidor: solo sabe entregarle los datos a su router.' },
    { id: 'tv', icon: 'tv', label: 'Televisor', x: 7, y: 75, info: 'Comparte la misma red local y el mismo acceso a Internet.' },
    { id: 'r', icon: 'router', label: 'Router', x: 25, y: 50, info: 'Marca la frontera entre la red de la casa y el resto del mundo.' },
    { id: 'a', icon: 'isp', label: 'ISP A', x: 44, y: 25, info: 'La red de tu proveedor. También es una red completa, con miles de clientes.' },
    { id: 'b', icon: 'isp', label: 'ISP B', x: 63, y: 25, info: 'Otro proveedor. Tiene un acuerdo con el ISP A para intercambiar tráfico.' },
    { id: 'c', icon: 'isp', label: 'ISP C', x: 53, y: 78, info: 'Un tercer proveedor, conectado con los dos. Da una ruta alternativa.' },
    { id: 's', icon: 'server', label: 'Servidor', x: 92, y: 50, info: 'Está en la red local de una empresa que quizá se encuentra en otro continente.' },
  ];
  links: NetLink[] = [{ a: 'pc', b: 'r', kind: 'wifi' }, { a: 'tv', b: 'r', kind: 'wifi' }, { a: 'r', b: 'a' }, { a: 'a', b: 'b', kind: 'fibra' }, { a: 'a', b: 'c', kind: 'fibra' }, { a: 'b', b: 'c', kind: 'fibra' }, { a: 'b', b: 's', kind: 'fibra' }, { a: 'c', b: 's', kind: 'fibra' }];
  steps: NetStep[] = [
    { at: 'pc', title: 'Red 1, tu casa', text: 'La solicitud nace en una red local pequeña.' },
    { at: 'r', title: 'La frontera', text: 'El router ve que el destino no está en la casa y pasa los datos a la red siguiente.' },
    { at: 'a', title: 'Red 2, tu proveedor', text: 'El ISP A no tiene al servidor entre sus clientes, pero sabe qué otra red puede acercarse.' },
    { at: 'b', title: 'Red 3, otro proveedor', text: 'Los datos cruzan de una empresa a otra. Ninguna controla el camino completo.' },
    { at: 's', title: 'Red 4, el destino', text: 'La red de la empresa recibe la solicitud y la entrega al servidor. La respuesta hará un viaje parecido en sentido contrario.' },
  ];
}
