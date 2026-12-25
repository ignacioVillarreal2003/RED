import { Component, signal } from '@angular/core';
import { KIT, NetLink, NetNode, NetStep, Bar, Part, Actor, Msg } from '../ui/kit';
import { DecisionLab } from '../labs/decision-lab';
import { JoinLab } from '../labs/join-lab';
import { SniffLab } from '../labs/sniff-lab';

@Component({ selector: 'page-wifi', imports: [KIT, DecisionLab, JoinLab, SniffLab], templateUrl: './wifi-y-datos-moviles.html' })
export class Page {
  gasto: Bar[] = [{ n: 'Mapas', v: 5, t: '5 MB' }, { n: 'Música', v: 72, t: '72 MB' }, { n: 'Videollamada', v: 1100, t: '1.1 GB' }, { n: 'Video HD', v: 2250, t: '2.3 GB' }, { n: 'Video 4K', v: 11250, t: '11 GB' }];
  trampa: Part[] = [
    { t: 'https://', n: 'Cifrado', d: 'Está presente y es válido. Cualquiera puede obtener un certificado, también un estafador.' },
    { t: 'mibanco.', n: 'La carnada', d: 'Parece el nombre del banco, pero está a la izquierda. El dueño de un dominio puede poner aquí lo que quiera.' },
    { t: 'acceso-seguro.example', n: 'El verdadero dueño', d: 'Las dos últimas partes antes de la primera barra son las que mandan. Este sitio pertenece a «acceso-seguro.example», no al banco.' },
    { t: '/mibanco.com/entrar', n: 'Más carnada', d: 'Después de la barra puede ir cualquier texto, incluso el nombre real del banco.' },
  ];
  portalA: Actor[] = [{ label: 'Teléfono', icon: 'phone' }, { label: 'Red del hotel', icon: 'ap' }, { label: 'Internet', icon: 'cloud' }];
  portalM: Msg[] = [
    { from: 0, to: 1, label: 'Me conecto', text: 'El teléfono se asocia y recibe una dirección IP. A simple vista, todo funciona.' },
    { from: 0, to: 1, label: 'Página de prueba', text: 'El sistema pide una página conocida para comprobar si hay Internet.' },
    { from: 1, to: 0, label: 'Ve a mi portal', text: 'La red no deja pasar la solicitud y responde con su propia página. El teléfono nota la diferencia y te la muestra.' },
    { from: 0, to: 1, label: 'Habitación 204', text: 'Completas el formulario. Evita usar aquí una contraseña que emplees en otros sitios.' },
    { from: 1, to: 1, label: 'Autorizado', text: 'La red anota tu equipo en una lista, normalmente por unas horas.' },
    { from: 0, to: 2, label: 'Navegación normal', text: 'Desde ahora tus datos pasan. Si la red era abierta, sigue siéndolo.' },
  ];
  so = signal<'android' | 'ios'>('android');
  nodes: NetNode[] = [
    { id: 't', icon: 'phone', label: 'Tu teléfono', x: 7, y: 50 }, { id: 'a', icon: 'ap', label: 'Wi-Fi del café', x: 32, y: 50 },
    { id: 'i', icon: 'cloud', label: 'Internet', x: 57, y: 50 }, { id: 'v', icon: 'server', label: 'Servidor VPN', x: 80, y: 20 }, { id: 'b', icon: 'server', label: 'Tu banco', x: 94, y: 72 },
  ];
  links: NetLink[] = [{ a: 't', b: 'a', kind: 'wifi' }, { a: 'a', b: 'i' }, { a: 'i', b: 'v', kind: 'fibra' }, { a: 'v', b: 'b', kind: 'fibra' }];
  steps: NetStep[] = [
    { at: 't', title: 'Se cifra antes de salir', text: 'El programa de VPN cifra todo el tráfico dentro del teléfono, antes de entregarlo a la radio.' },
    { at: 'a', title: 'El café no ve el contenido', text: 'Quien administra el Wi-Fi, o alguien que escuche el aire, solo ve datos ilegibles que van hacia el servidor VPN.' },
    { at: 'i', title: 'Tampoco tu proveedor', text: 'Los datos cruzan Internet dentro de ese túnel cifrado.' },
    { at: 'v', title: 'Aquí termina el túnel', text: 'El servidor VPN quita su capa de cifrado y reenvía el tráfico. Desde este punto, la protección depende del sitio: por eso sigue siendo importante que use HTTPS.' },
    { at: 'b', title: 'Llega al destino', text: 'El banco ve la conexión como si viniera del servidor VPN.' },
  ];
}
