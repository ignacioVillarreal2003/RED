import { Component } from '@angular/core';
import { Actor, KIT, Msg, Era, Bar } from '../ui/kit';
import { ChannelLab } from '../labs/channel-lab';
import { CompatLab } from '../labs/compat-lab';
import { AirtimeLab } from '../labs/airtime-lab';

@Component({ selector: 'page-estandares', imports: [KIT, ChannelLab, CompatLab, AirtimeLab], templateUrl: './estandares-wifi.html' })
export class Page {
  wifi: Era[] = [
    { y: '1997', t: '802.11', d: 'La primera versión alcanzaba 2 Mbps.' },
    { y: '1999', t: 'a y b', d: 'Se publican dos caminos a la vez. Triunfa la «b», más lenta pero más barata y con más alcance. Nace la marca Wi-Fi.' },
    { y: '2003', t: 'g', d: 'Lleva los 54 Mbps a la banda de 2.4 GHz y conserva la compatibilidad con «b».' },
    { y: '2009', t: 'n, Wi-Fi 4', d: 'Usa varias antenas a la vez y funciona en las dos bandas.' },
    { y: '2013', t: 'ac, Wi-Fi 5', d: 'Canales más anchos en 5 GHz. Es el salto que permite ver video en alta definición en varios equipos.' },
    { y: '2021', t: 'ax, Wi-Fi 6', d: 'No busca solo más velocidad, sino funcionar mejor cuando hay muchos equipos.' },
  ];
  aireA: Actor[] = [{ label: 'Portátil', icon: 'laptop' }, { label: 'Router', icon: 'ap' }, { label: 'Teléfono', icon: 'phone' }];
  aireM: Msg[] = [
    { from: 2, to: 1, label: 'Datos', text: 'El teléfono está transmitiendo. La portátil también quiere hacerlo, pero escucha primero y nota que el canal está ocupado.' },
    { from: 1, to: 2, label: 'Recibido', text: 'El router confirma. En el aire se pierden muchos mensajes, así que cada uno se confirma.' },
    { from: 0, to: 0, label: 'Espera al azar', text: 'El canal quedó libre. La portátil espera un tiempo breve elegido al azar, para no hablar justo a la vez que otro que también esperaba.' },
    { from: 0, to: 1, label: 'Datos', text: 'Nadie se adelantó, así que transmite. Los demás escuchan y callan.' },
    { from: 1, to: 0, label: 'Recibido', text: 'Si esta confirmación no llegara, la portátil supondría que hubo un choque, esperaría más tiempo y repetiría.' },
  ];
  anchos: Bar[] = [{ n: '2.4 GHz habitual', v: 20, t: '20 MHz' }, { n: 'Doble', v: 40, t: '40 MHz' }, { n: 'Wi-Fi 5 habitual', v: 80, t: '80 MHz' }, { n: 'Wi-Fi 6', v: 160, t: '160 MHz' }, { n: 'Wi-Fi 7', v: 320, t: '320 MHz' }];
  actors: Actor[] = [{ label: 'Portátil', icon: 'laptop' }, { label: 'Punto de acceso', icon: 'ap' }];
  msgs: Msg[] = [
    { from: 1, to: 0, label: 'Baliza: soy «CasaAzul»', text: 'El punto de acceso anuncia su nombre unas diez veces por segundo, junto con los estándares y la seguridad que admite. Es lo que llena la lista de redes.' },
    { from: 0, to: 1, label: '¿Está «CasaAzul»?', text: 'La portátil también puede preguntar por una red. Con el SSID oculto, es la única forma de encontrarla.' },
    { from: 0, to: 1, label: 'Quiero asociarme', text: 'Indica qué estándares admite. De ahí sale la mejor combinación que ambos comparten.' },
    { from: 1, to: 0, label: 'Asociación aceptada', text: 'Hay un enlace de radio, pero todavía no se puede usar la red.' },
    { from: 0, to: 1, label: 'Demostrar que sé la clave', text: 'Los dos comprueban que conocen la frase de contraseña sin enviarla nunca por el aire.' },
    { from: 1, to: 0, label: 'Clave de cifrado lista', text: 'Queda una clave propia de esta conexión. Desde aquí, los datos viajan cifrados y ya se puede pedir una dirección IP.' },
  ];
}
