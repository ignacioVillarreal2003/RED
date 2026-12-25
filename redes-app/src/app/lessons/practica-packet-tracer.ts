import { Component } from '@angular/core';
import { KIT, NetLink, NetNode, Actor, Msg } from '../ui/kit';
import { ChecklistLab, Step } from '../labs/checklist-lab';
import { FaultLab } from '../labs/fault-lab';

@Component({ selector: 'page-practica', imports: [KIT, ChecklistLab, FaultLab], templateUrl: './practica-packet-tracer.html' })
export class Page {
  pingA: Actor[] = [{ label: 'PC', icon: 'pc' }, { label: 'Switch', icon: 'switch' }, { label: 'Router', icon: 'router' }];
  pingM: Msg[] = [
    { from: 0, to: 1, label: '¿Quién es .0.1?', text: 'La PC conoce la IP del router, pero no su dirección física. Pregunta a todos con un mensaje ARP.' },
    { from: 1, to: 2, label: '¿Quién es .0.1?', text: 'El switch lo copia en todos los puertos, porque va dirigido a todos.' },
    { from: 2, to: 0, label: 'Soy yo', text: 'Solo contesta el dueño de esa dirección, con su MAC. La PC la guarda por un tiempo.' },
    { from: 0, to: 2, label: 'Solicitud de eco', text: 'Ahora sí envía el ping. La MAC de destino es la que acaba de aprender.' },
    { from: 2, to: 0, label: 'Respuesta de eco', text: 'El router devuelve los mismos datos. La PC mide el tiempo y muestra el resultado.' },
  ];
  nodes: NetNode[] = [
    { id: 'i', icon: 'isp', label: 'ISP', x: 7, y: 50, info: 'Una empresa de cable que ofrece televisión e Internet por la misma línea.' },
    { id: 'd', icon: 'splitter', label: 'Divisor', x: 25, y: 50, info: 'Reparte la señal del cable coaxial entre el televisor y el módem.' },
    { id: 't', icon: 'tv', label: 'Televisor', x: 44, y: 16, info: 'Usa la parte de la señal que contiene los canales.' },
    { id: 'm', icon: 'modem', label: 'Cable módem', x: 44, y: 78, info: 'Extrae los datos de Internet y los entrega por Ethernet.' },
    { id: 'r', icon: 'router', label: 'Router', x: 66, y: 50, info: 'Dirección local 192.168.0.1. Reparte direcciones por DHCP y crea la red Wi-Fi.' },
    { id: 'o', icon: 'pc', label: 'PC oficina', x: 91, y: 14, info: 'Desde aquí se configura el router.' },
    { id: 'b', icon: 'pc', label: 'Dormitorio', x: 91, y: 50, info: 'Se conecta igual que la PC de la oficina.' },
    { id: 'l', icon: 'laptop', label: 'Portátil', x: 91, y: 86, info: 'Se une a la red inalámbrica MyHome.' },
  ];
  links: NetLink[] = [{ a: 'i', b: 'd', kind: 'wan' }, { a: 'd', b: 't', label: 'coaxial' }, { a: 'd', b: 'm', label: 'coaxial' }, { a: 'm', b: 'r' }, { a: 'r', b: 'o' }, { a: 'r', b: 'b' }, { a: 'r', b: 'l', kind: 'wifi' }];
  steps: Step[] = [
    { title: 'Conectar los dispositivos', intro: 'Los cables están en el menú de conexiones de Packet Tracer. El coaxial lleva la señal del proveedor; el de cobre directo une equipos distintos dentro de la casa.', items: ['Coaxial: del divisor al <b>puerto 0</b> del cable módem.', 'Coaxial: del televisor al <b>puerto coaxial 2</b> del divisor.', 'Cobre directo: del puerto restante del cable módem al puerto de <b>Internet</b> del router.', 'Cobre directo: de <b>FastEthernet0</b> de la PC de la oficina a un puerto <b>Gigabit Ethernet</b> del router.', 'Cobre directo: de la PC del dormitorio a otro puerto <b>Gigabit Ethernet</b> del router.'], result: 'Al encender el televisor se ve una imagen.' },
    { title: 'Obtener una dirección IP', intro: 'La PC de la oficina viene con una configuración estática. Hay que pedirle que use DHCP.', items: ['Abre <b>PC de la oficina &gt; Escritorio &gt; Configuración de IP</b>.', 'Cambia de Estático a <b>DHCP</b>.', 'Anota la puerta de enlace predeterminada: <code>192.168.0.1</code>.'], result: 'La PC tiene una dirección de la misma red que el router. Si tarda, usa el avance rápido.' },
    { title: 'Entrar al router', intro: 'La puerta de enlace es la dirección del router, y ahí responde su página de configuración.', items: ['Abre <b>Web Browser</b> en la PC de la oficina.', 'Ingresa <code>192.168.0.1</code> y presiona <b>Go</b>.', 'Usa <code>admin</code> como usuario y como contraseña.'], result: 'Se abre el panel del router. Que <code>admin</code> funcione es justamente el problema que vas a corregir.' },
    { title: 'Ajustes básicos', intro: 'Cada página tiene su propio botón Save Settings, abajo de todo. Si cambias de página sin guardar, se pierde lo que hiciste.', items: ['Limita la cantidad de usuarios de DHCP a <b>10</b> y guarda.', 'Si se pierde la conexión, ingresa otra vez la dirección del router o renueva la configuración IP.', 'En <b>Administration</b>, cambia la contraseña a <code>MyPassword1!</code> y guarda.', 'Inicia sesión de nuevo con la contraseña nueva.'], result: 'El panel solo acepta la contraseña nueva.' },
    { title: 'Crear la red inalámbrica', intro: 'Todo está en los submenús de Wireless.', items: ['Habilita la red de <b>2.4 GHz</b>.', 'Cambia el nombre de la red a <code>MyHome</code> y guarda.', 'En <b>Wireless Security</b>, elige <b>WPA2 Personal</b>.', 'Escribe la frase <code>MyPassPhrase1!</code> y guarda.'], result: 'El router anuncia una red llamada MyHome, protegida con WPA2.' },
    { title: 'Conectar la portátil', intro: 'La portátil no usa cable. Debe encontrar la red y demostrar que conoce la clave.', items: ['Abre <b>Laptop &gt; Desktop &gt; PC Wireless</b>.', 'Ve a <b>Connect</b>, elige MyHome y presiona <b>Connect</b>.', 'Ingresa <code>MyPassPhrase1!</code> como clave compartida.', 'Comprueba en <b>Link Information</b> que se conectó al punto de acceso.', 'En <b>IP Configuration</b>, confirma que la dirección empiece con <code>192</code>.'], result: 'La portátil está en la misma red que las PC cableadas.' },
    { title: 'Probar la conectividad', intro: 'Abrir una página comprueba todo de una sola vez: enlace, dirección, puerta de enlace, DNS y servidor.', items: ['En la portátil, abre el navegador y visita <code>skillsforall.srv</code>.', 'Repite la prueba en la PC de la oficina.', 'Repite la prueba en la PC del dormitorio.'], result: 'Aparece un mensaje de bienvenida y la actividad marca 100 %. Si no, la ventana de resultados indica qué falta.' },
  ];
}
