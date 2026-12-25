import { Component, computed, signal } from '@angular/core';
import { Actor, KIT, Msg, Era, Bar } from '../ui/kit';
import { HopLab } from '../labs/hop-lab';

@Component({ selector: 'page-bluetooth', imports: [KIT, HopLab], templateUrl: './bluetooth.html' })
export class Page {
  versiones: Era[] = [
    { y: '1994', t: 'Origen', d: 'La empresa sueca Ericsson busca reemplazar el cable entre teléfonos y accesorios.' },
    { y: '1999', t: 'Versión 1.0', d: 'Varias empresas publican la primera especificación común.' },
    { y: '2010', t: '4.0, LE', d: 'Aparece el modo de baja energía, que hace posibles los relojes y sensores que duran meses.' },
    { y: '2016', t: '5.0', d: 'Mejora el alcance y la velocidad del modo de baja energía.' },
    { y: '2020', t: 'LE Audio', d: 'Se presenta un sistema de sonido más eficiente, que además permite transmitir a muchos auriculares a la vez.' },
  ];
  codecs: Bar[] = [{ n: 'CD sin comprimir', v: 1411, t: '1411 kbps' }, { n: 'Códec avanzado', v: 990, t: '990 kbps' }, { n: 'SBC, el básico', v: 328, t: '328 kbps' }, { n: 'Llamada telefónica', v: 64, t: '64 kbps' }];
  actors: Actor[] = [{ label: 'Teléfono', icon: 'phone' }, { label: 'Auricular', icon: 'headset' }];
  msgs: Msg[] = [
    { from: 1, to: 1, label: 'Entra en modo visible', text: 'Al mantener presionado su botón, el auricular acepta que otros lo descubran. Normalmente está oculto, por seguridad y para ahorrar batería.' },
    { from: 0, to: 1, label: '¿Quién está cerca?', text: 'El teléfono emite una búsqueda. Solo contestan los equipos que están en modo visible.' },
    { from: 1, to: 0, label: 'Nombre, clase y servicios', text: 'El auricular se presenta: cómo se llama, qué tipo de aparato es, qué servicios ofrece y qué versión de Bluetooth admite.' },
    { from: 0, to: 1, label: 'Quiero emparejarme', text: 'Eliges el auricular en la lista y el teléfono lo solicita.' },
    { from: 0, to: 0, label: 'Comprobación', text: 'Según el equipo, se pide un PIN, se comparan dos códigos en pantalla o se acepta directamente, si el accesorio no tiene pantalla ni teclas.' },
    { from: 1, to: 0, label: 'Clave compartida', text: 'Los dos lados generan una clave secreta y la guardan. Es lo que evita repetir todo el proceso.' },
    { from: 0, to: 1, label: 'Audio cifrado', text: 'La conexión queda lista. En los próximos encuentros se reconocerán por la clave y llegarán directo a este punto.' },
  ];
  guides = [
    { n: 'Android', s: ['Pon el accesorio en modo detectable, según su manual, y averigua si usa un PIN.', 'Abre Configuración > Conexión inalámbrica y redes.', 'Toca Bluetooth para activarlo y luego abre la pestaña de Bluetooth.', 'Toca Buscar dispositivos y elige el tuyo.', 'Escribe el PIN, si lo pide.', 'Vuelve a tocar el nombre del dispositivo para conectarte.'] },
    { n: 'iOS', s: ['Pon el accesorio en modo detectable, según su manual, y averigua si usa un PIN.', 'Abre Configuración > Bluetooth y actívalo.', 'Toca el dispositivo detectado.', 'Escribe el PIN, si lo pide.'] },
    { n: 'Windows', s: ['Pon el auricular en modo de emparejamiento. En muchos modelos, la luz parpadea en rojo y azul.', 'Abre Inicio > Configuración > Dispositivos. En Windows 11, la sección se llama Bluetooth y dispositivos.', 'Elige Agregar Bluetooth u otro dispositivo, y después Bluetooth.', 'Selecciona el auricular en la lista.', 'Haz clic en Listo. Debe aparecer conectado para voz y música.'] },
  ];
  g = signal(0);
  guide = computed(() => this.guides[this.g()]);
}
