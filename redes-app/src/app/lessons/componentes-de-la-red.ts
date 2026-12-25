import { Component, computed, signal } from '@angular/core';
import { KIT } from '../ui/kit';
import { Icon, IconName } from '../ui/icons';
import { RouteLab } from '../labs/route-lab';
import { SwitchLab } from '../labs/switch-lab';
import { FrameLab } from '../labs/frame-lab';

@Component({ selector: 'page-componentes', imports: [KIT, Icon, RouteLab, SwitchLab, FrameLab], templateUrl: './componentes-de-la-red.html', styleUrl: './componentes-de-la-red.css' })
export class Page {
  symbols: { n: string; i: IconName; g: string; t: string }[] = [
    { n: 'Computadora', i: 'pc', g: 'Final', t: 'Origen o destino de los mensajes. Las portátiles usan un símbolo propio, pero cumplen el mismo papel.' },
    { n: 'Teléfono IP', i: 'ipphone', g: 'Final', t: 'Parece un teléfono de oficina, pero convierte la voz en datos y la envía por la red.' },
    { n: 'Impresora', i: 'printer', g: 'Final', t: 'Si está conectada a la red, es un host con su propia dirección.' },
    { n: 'Servidor', i: 'server', g: 'Final', t: 'Aunque trabaje para muchos, también es un extremo: los mensajes terminan o empiezan en él.' },
    { n: 'Switch', i: 'switch', g: 'Intermediario', t: 'Une los equipos de una misma red local. Aprende en qué puerto está cada uno y entrega cada mensaje solo a quien corresponde.' },
    { n: 'Router', i: 'router', g: 'Intermediario', t: 'Une redes distintas y elige por dónde sigue cada mensaje. Sus flechas representan justamente esos caminos.' },
    { n: 'Punto de acceso', i: 'ap', g: 'Intermediario', t: 'Conecta equipos inalámbricos con la red cableada. Traduce entre radio y cable.' },
    { n: 'Firewall', i: 'firewall', g: 'Intermediario', t: 'Compara el tráfico con una lista de reglas y decide qué pasa y qué se bloquea.' },
    { n: 'Nube', i: 'cloud', g: 'Representación', t: 'No es un equipo ni un medio. Significa «aquí hay otra red cuyos detalles no importan ahora», con frecuencia Internet.' },
  ];
  sel = signal(4);
  cur = computed(() => this.symbols[this.sel()]);
}
