import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { ChatLab } from '../labs/chat-lab';
import { StepCase, StepNode, StepsLab } from '../labs/steps-lab';

@Component({ selector: 'page-mensajeria-y-voz', imports: [KIT, ChatLab, StepsLab], templateUrl: './mensajeria-y-voz.html' })
export class Page {
  nodes: StepNode[] = [{ n: 'Tu equipo', s: 'Cliente de voz' }, { n: 'Servidor de voz', s: 'Ubica a los usuarios' }, { n: 'Puerta de enlace', s: 'Une Internet y la PSTN' }, { n: 'Quien atiende', s: 'Otro cliente o un teléfono' }];
  cases: StepCase[] = [
    { n: 'A alguien del mismo servicio', steps: [
      { w: [0, 1], t: 'Eliges un nombre de la lista.', d: 'El servidor sabe si esa persona está conectada y en qué dirección.', k: 'Llamar a: madhav' },
      { w: [1, 3], t: 'Suena del otro lado.', d: 'El servidor avisa que hay una llamada y los dos equipos acuerdan cómo codificar la voz.', k: 'Llamada entrante' },
      { w: [0, 3], t: 'La voz viaja en paquetes.', d: 'El micrófono produce una señal analógica. Se convierte en números, se reparte en paquetes y suele enviarse por UDP.', k: 'IP | UDP | 20 ms de voz' }] },
    { n: 'A un teléfono común', steps: [
      { w: [0, 1], t: 'Marcas un número.', d: 'No es un usuario del servicio. Hay que salir a la red telefónica.', k: 'Llamar a: un número de línea' },
      { w: [1, 2], t: 'Interviene una puerta de enlace.', d: 'Traduce entre los paquetes IP y la red telefónica pública. Por eso la llamada puede tener costo.', k: 'IP ↔ PSTN' },
      { w: [2, 3], t: 'Suena un teléfono cualquiera.', d: 'Quien atiende no nota que la llamada empezó en Internet.', k: 'Llamada telefónica' }] },
  ];
}
