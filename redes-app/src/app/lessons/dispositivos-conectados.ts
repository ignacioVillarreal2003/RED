import { Component } from '@angular/core';
import { KIT, NetLink, NetNode, Bar, NetStep } from '../ui/kit';
import { IrrigationLab } from '../labs/irrigation-lab';
import { EdgeLab } from '../labs/edge-lab';

@Component({ selector: 'page-dispositivos', imports: [KIT, IrrigationLab, EdgeLab], templateUrl: './dispositivos-conectados.html' })
export class Page {
  consumo: Bar[] = [
    { n: 'Sensor de humedad', v: 14.4, t: '14 KB' },
    { n: 'Música, 1 hora', v: 72000, t: '72 MB' },
    { n: 'Televisor, 3 horas', v: 6750000, t: '6.8 GB' },
    { n: 'Cámara, todo el día', v: 21600000, t: '21.6 GB' },
  ];
  mq: NetNode[] = [
    { id: 's', icon: 'sensor', label: 'Sensor', x: 12, y: 50, info: 'Publica la humedad en el tema «jardín/humedad» y vuelve a dormir para ahorrar batería.' },
    { id: 'b', icon: 'server', label: 'Intermediario', x: 48, y: 50, info: 'Recibe cada publicación y la reparte entre quienes se suscribieron al tema.' },
    { id: 'v', icon: 'valve', label: 'Riego', x: 88, y: 18, info: 'Está suscrito para decidir si abre la válvula.' },
    { id: 'p', icon: 'phone', label: 'Teléfono', x: 88, y: 80, info: 'Está suscrito para dibujar el gráfico en la aplicación.' },
  ];
  mqLinks: NetLink[] = [{ a: 's', b: 'b', kind: 'wifi' }, { a: 'b', b: 'v' }, { a: 'b', b: 'p', kind: 'wifi' }];
  mqSteps: NetStep[] = [
    { at: 's', title: 'Mide', text: 'El sensor despierta, mide la humedad y prepara un mensaje para el tema «jardín/humedad».' },
    { at: 'b', title: 'Publica', text: 'Envía el dato una sola vez. No sabe si lo leerá alguien.' },
    { at: 'v', title: 'El riego se entera', text: 'El intermediario entrega una copia a cada suscriptor. El riego decide si debe actuar.' },
    { at: 'b', title: 'Queda otra copia', text: 'El mismo mensaje se reparte al resto. El sensor ya está dormido.' },
    { at: 'p', title: 'El teléfono también', text: 'La aplicación actualiza el gráfico. Ninguno de los dos suscriptores conoce al otro.' },
  ];
  nodes: NetNode[] = [
    { id: 'r', icon: 'router', label: 'Router', x: 50, y: 50, info: 'Todos los dispositivos de la casa pasan por él para llegar a Internet.' },
    { id: 'c', icon: 'camera', label: 'Cámara', x: 12, y: 18, info: 'Sistema de seguridad. Envía video de forma continua, así que usa mucho más la subida que la descarga.' },
    { id: 's', icon: 'sensor', label: 'Clima', x: 12, y: 76, info: 'Envía unos pocos bytes cada tanto. Casi no usa la red, pero necesita que esté siempre disponible.' },
    { id: 't', icon: 'tv', label: 'Televisor', x: 50, y: 12, info: 'Accede a contenido sin el equipo del proveedor de TV. Es de los que más descarga.' },
    { id: 'f', icon: 'phone', label: 'Teléfono', x: 88, y: 18, info: 'Suele ser el control remoto de todos los demás.' },
    { id: 'w', icon: 'watch', label: 'Reloj', x: 88, y: 76, info: 'Normalmente se conecta al teléfono por Bluetooth y usa la conexión de este para llegar a Internet.' },
  ];
  links: NetLink[] = [{ a: 'c', b: 'r', kind: 'wifi' }, { a: 's', b: 'r', kind: 'wifi' }, { a: 't', b: 'r' }, { a: 'f', b: 'r', kind: 'wifi' }, { a: 'w', b: 'f', kind: 'wifi', label: 'Bluetooth' }];
  json = `{
  "dispositivo": "suelo-norte-07",
  "medicion": "humedad",
  "valor": 31.4,
  "unidad": "%",
  "hora": "2026-03-14T09:30:00Z",
  "bateria": 82
}`;
  orden = `{
  "destino": "valvula-norte-02",
  "accion": "abrir",
  "motivo": "humedad por debajo de 35 %",
  "cierre_automatico_min": 20
}`;
}
