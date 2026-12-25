import { Component } from '@angular/core';
import { Actor, KIT, Msg } from '../ui/kit';
import { TalkLab } from '../labs/talk-lab';
import { AgreeLab } from '../labs/agree-lab';
import { RulesLab } from '../labs/rules-lab';
import { SegmentLab } from '../labs/segment-lab';

@Component({ selector: 'page-protocolos', imports: [KIT, TalkLab, AgreeLab, RulesLab, SegmentLab], templateUrl: './protocolos-de-comunicacion.html' })
export class Page {
  actors: Actor[] = [{ label: 'Origen', icon: 'laptop' }, { label: 'Destino', icon: 'server' }];
  con: Msg[] = [
    { from: 0, to: 1, label: 'Parte 1', text: 'El origen envía la primera parte y pone en marcha un reloj.' },
    { from: 1, to: 0, label: 'Recibí la 1', text: 'Llega el acuse de recibo. Ya se puede olvidar esa parte.' },
    { from: 0, to: 0, label: 'Parte 2, perdida', text: 'La segunda parte sale, pero se pierde en el camino. El destino ni siquiera sabe que existió.' },
    { from: 0, to: 0, label: 'Se acaba el tiempo', text: 'El reloj llega a cero sin noticias. El silencio también es información.' },
    { from: 0, to: 1, label: 'Parte 2, otra vez', text: 'El origen conserva una copia y la reenvía.' },
    { from: 1, to: 0, label: 'Recibí la 2', text: 'Ahora sí. El mensaje está completo, a cambio de un poco más de tiempo.' },
  ];
}
