import { Component } from '@angular/core';
import { KIT, NetLink, NetNode, NetStep, Era, Actor, Msg } from '../ui/kit';
import { RangeLab } from '../labs/range-lab';
import { GpsLab } from '../labs/gps-lab';
import { CellsLab } from '../labs/cells-lab';

@Component({ selector: 'page-inalambricas', imports: [KIT, RangeLab, GpsLab, CellsLab], templateUrl: './redes-inalambricas.html' })
export class Page {
  gens: Era[] = [
    { y: '1980', t: '1G', d: 'Voz analógica, sin cifrado. Quien tuviera un receptor adecuado podía escuchar las llamadas.' },
    { y: '1991', t: '2G', d: 'La voz pasa a ser digital y aparecen los mensajes de texto. GSM permite usar el teléfono en muchos países.' },
    { y: '2001', t: '3G', d: 'Internet en el teléfono empieza a ser práctico: correo, mapas y primeras videollamadas.' },
    { y: '2009', t: '4G', d: 'Toda la red funciona con paquetes, incluida la voz. Hace posible ver video en cualquier lugar.' },
    { y: '2019', t: '5G', d: 'Más capacidad, menor demora y muchos más equipos por celda. En su banda más alta alcanza velocidades enormes, pero a muy corta distancia.' },
  ];
  pagoA: Actor[] = [{ label: 'Teléfono', icon: 'phone' }, { label: 'Terminal', icon: 'pay' }, { label: 'Red de pagos', icon: 'cloud' }, { label: 'Banco', icon: 'server' }];
  pagoM: Msg[] = [
    { from: 1, to: 0, label: 'Campo magnético', text: 'La terminal genera un campo de pocos centímetros. El teléfono lo detecta y muestra la tarjeta.' },
    { from: 0, to: 0, label: 'Huella o rostro', text: 'Tú autorizas el pago. Sin este paso, el teléfono no entrega nada.' },
    { from: 0, to: 1, label: 'Token y código', text: 'Envía el identificador sustituto y un código válido solo para esta compra.' },
    { from: 1, to: 2, label: 'Token e importe', text: 'El comercio pasa los datos por su conexión habitual. Nunca vio el número real.' },
    { from: 2, to: 3, label: 'Tarjeta real', text: 'La red de pagos traduce el token y consulta a tu banco.' },
    { from: 3, to: 1, label: 'Aprobado', text: 'La respuesta vuelve en un par de segundos.' },
  ];
  nodes: NetNode[] = [
    { id: 'f', icon: 'phone', label: 'Teléfono', x: 50, y: 50, info: 'Tiene una radio para cada tecnología y puede usarlas todas a la vez.' },
    { id: 't', icon: 'tower', label: 'Torre celular', x: 13, y: 18, info: 'Da voz y datos en un radio de cientos de metros a varios kilómetros.' },
    { id: 'g', icon: 'satellite', label: 'Satélites GPS', x: 50, y: 10, info: 'Solo transmiten. No saben que tu teléfono existe.' },
    { id: 'w', icon: 'ap', label: 'Wi-Fi', x: 87, y: 18, info: 'Conecta con la red local y, a través de ella, con Internet.' },
    { id: 'h', icon: 'headset', label: 'Audio del auto', x: 13, y: 78, info: 'Se conecta por Bluetooth para llevar el sonido sin cables.' },
    { id: 'p', icon: 'pay', label: 'Caja', x: 87, y: 78, info: 'Se comunica por NFC cuando el teléfono está a pocos centímetros.' },
  ];
  links: NetLink[] = [{ a: 'f', b: 't', kind: 'wifi' }, { a: 'g', b: 'f', kind: 'wifi' }, { a: 'f', b: 'w', kind: 'wifi' }, { a: 'f', b: 'h', kind: 'wifi' }, { a: 'f', b: 'p', kind: 'wifi' }];
  steps: NetStep[] = [
    { at: 't', title: 'Entra una llamada', text: 'El hijo de Kishori la llama. La voz llega por la red celular.' },
    { at: 'f', title: 'El teléfono hace de puente', text: 'Recibe el audio por una radio y lo reenvía por otra. Las dos trabajan al mismo tiempo.' },
    { at: 'h', title: 'Suena en los altavoces', text: 'Al encender el motor, el auto se conecta por Bluetooth y toma el sonido de la llamada.' },
    { at: 'f', title: 'Busca el restaurante', text: 'Está lejos de su casa, así que la búsqueda usa los datos móviles.' },
    { at: 'g', title: 'Necesita saber dónde está', text: 'El teléfono escucha las señales de varios satélites y calcula su posición. No les envía nada.' },
    { at: 'f', title: 'Combina todo', text: 'Dibuja la posición sobre un mapa que descargó por la red celular y dicta las indicaciones por Bluetooth.' },
    { at: 'p', title: 'Paga la cena', text: 'Un paso que agregamos a la historia: acercar el teléfono a la caja usaría una radio más, NFC.' },
  ];
}
