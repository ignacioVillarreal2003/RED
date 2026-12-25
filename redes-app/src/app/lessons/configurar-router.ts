import { Component } from '@angular/core';
import { Actor, KIT, Msg, Part, NetNode, NetLink, NetStep, Era } from '../ui/kit';
import { RouterConfigLab } from '../labs/router-config-lab';
import { PassLab } from '../labs/pass-lab';

@Component({ selector: 'page-configurar', imports: [KIT, RouterConfigLab, PassLab], templateUrl: './configurar-router.html' })
export class Page {
  ip: Part[] = [
    { t: '192.168.0', n: 'Red', d: 'Es igual en todos los equipos de la casa. La máscara lo indica con tres 255.' },
    { t: '.10', n: 'Host', d: 'Distingue a cada equipo dentro de la red. Puede ir del 1 al 254: el 0 nombra a la red completa y el 255 sirve para hablarles a todos.' },
    { t: '/24', n: 'Máscara abreviada', d: 'Otra manera de escribir 255.255.255.0. Significa que los primeros 24 bits son la parte de red.' },
  ];
  gn: NetNode[] = [
    { id: 'v', icon: 'phone', label: 'Visita', x: 12, y: 18, info: 'Se conecta a la red de invitados, con su propia contraseña.' },
    { id: 'k', icon: 'camera', label: 'Cámara barata', x: 12, y: 80, info: 'Tampoco confías del todo en ella. La red de invitados es un buen lugar.' },
    { id: 'r', icon: 'router', label: 'Router', x: 46, y: 50, info: 'Mantiene las dos redes separadas y les da la misma salida a Internet.' },
    { id: 'i', icon: 'cloud', label: 'Internet', x: 86, y: 16, info: 'Las dos redes pueden llegar aquí.' },
    { id: 'p', icon: 'pc', label: 'Tu PC', x: 86, y: 82, info: 'Está en la red principal. Los invitados no pueden verla.' },
  ];
  gl: NetLink[] = [{ a: 'v', b: 'r', kind: 'wifi' }, { a: 'k', b: 'r', kind: 'wifi' }, { a: 'r', b: 'i' }, { a: 'r', b: 'p' }];
  gs: NetStep[] = [
    { at: 'v', title: 'La visita navega', text: 'Pide una página desde la red de invitados.' },
    { at: 'r', title: 'El router lo permite', text: 'El destino es Internet, que está autorizado para esta red.' },
    { at: 'i', title: 'Funciona', text: 'La página se abre con normalidad.' },
    { at: 'r', title: 'Ahora busca tu PC', text: 'Una aplicación de la visita intenta explorar la red local. El router ve que el destino es la red principal y descarta el intento. Tu PC no se entera.' },
  ];
  sec: Era[] = [
    { y: '1997', t: 'WEP', d: 'Su cifrado repetía partes de la clave. Hoy se rompe en minutos con programas gratuitos. No debe usarse nunca.' },
    { y: '2003', t: 'WPA', d: 'Un arreglo provisional, pensado para funcionar en los equipos que ya estaban vendidos. También está superado.' },
    { y: '2004', t: 'WPA2', d: 'Introduce el cifrado AES, que sigue siendo sólido. Su punto débil es la frase: si es corta, se puede adivinar sin conexión a tu red.' },
    { y: '2018', t: 'WPA3', d: 'Cambia el saludo inicial. Para probar cada clave, el atacante debe hablar con tu router, y ya no puede hacerlo por su cuenta. Es la mejor opción si tus equipos la admiten.' },
  ];
  actors: Actor[] = [{ label: 'Computadora', icon: 'pc' }, { label: 'Router (DHCP)', icon: 'router' }];
  msgs: Msg[] = [
    { from: 0, to: 1, label: '¿Hay un servidor DHCP?', text: 'La computadora recién conectada no tiene dirección ni sabe quién reparte. Envía la pregunta a toda la red local.' },
    { from: 1, to: 0, label: 'Te ofrezco 192.168.0.10', text: 'El router busca una dirección libre y la propone, junto con el resto de los datos necesarios.' },
    { from: 0, to: 1, label: 'Acepto 192.168.0.10', text: 'La computadora la pide formalmente. También lo hace a la vista de todos, para que cualquier otro servidor DHCP sepa que su oferta no se usará.' },
    { from: 1, to: 0, label: 'Confirmado por 24 horas', text: 'El router anota la asignación. No es para siempre: es un préstamo que se renueva mientras el equipo siga en la red.' },
  ];
  ipconfig = `C:\\> ipconfig /all

Adaptador de Ethernet Ethernet:
   DHCP habilitado . . . . . . . . . : sí
   Dirección IPv4. . . . . . . . . . : 192.168.0.10
   Máscara de subred . . . . . . . . : 255.255.255.0
   Puerta de enlace predeterminada . : 192.168.0.1
   Servidor DHCP . . . . . . . . . . : 192.168.0.1
   Servidores DNS. . . . . . . . . . : 192.168.0.1`;
}
