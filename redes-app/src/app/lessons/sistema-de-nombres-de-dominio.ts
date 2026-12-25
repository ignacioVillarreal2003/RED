import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { NslookLab } from '../labs/nslook-lab';
import { StepCase, StepNode, StepsLab } from '../labs/steps-lab';

@Component({ selector: 'page-sistema-de-nombres-de-dominio', imports: [KIT, NslookLab, StepsLab], templateUrl: './sistema-de-nombres-de-dominio.html' })
export class Page {
  nodes: StepNode[] = [{ n: 'Tu PC', s: 'Pregunta' }, { n: 'Recursivo', s: 'El DNS que usas' }, { n: 'Raíz', s: 'Conoce .com' }, { n: '.com', s: 'Conoce cisco.com' }, { n: 'Autoritativo', s: 'Datos de cisco.com' }];
  cases: StepCase[] = [
    { n: 'Primera consulta', steps: [
      { w: [0, 1], t: 'La PC pregunta una sola vez.', d: 'Se dirige al servidor que recibió por DHCP. Es el que hará todo el trabajo.', k: '¿www.cisco.com?' },
      { w: [1, 2], t: 'Pregunta a un servidor raíz.', d: 'No conoce la dirección, pero sabe quién se ocupa de los nombres que terminan en .com.', k: '«Pregunta a los de .com»' },
      { w: [1, 3], t: 'Pregunta a los de .com.', d: 'Tampoco la conocen. Indican qué servidor administra cisco.com.', k: '«Pregunta al de cisco.com»' },
      { w: [1, 4], t: 'Pregunta al autoritativo.', d: 'Este tiene el dato oficial e indica cuánto tiempo se lo puede guardar.', k: '172.230.155.162' },
      { w: [1, 0], t: 'La PC recibe la dirección.', d: 'El servidor guarda una copia, por si alguien más la pide.', k: 'www.cisco.com = 172.230.155.162' }] },
    { n: 'Otra PC, un minuto después', steps: [
      { w: [0, 1], t: 'La misma pregunta.', d: 'Llega de otro equipo de la red.', k: '¿www.cisco.com?' },
      { w: [1, 0], t: 'Respuesta inmediata.', d: 'Estaba guardada en la caché. No hizo falta consultar a nadie más.', k: 'www.cisco.com = 172.230.155.162' }] },
    { n: 'Un nombre que no existe', steps: [
      { w: [0, 1], t: 'La PC pregunta.', d: 'Alguien escribió mal el nombre.', k: '¿www.csico.example?' },
      { w: [1, 2], t: 'La raíz no lo conoce.', d: 'Nadie administra esa terminación, así que la búsqueda acaba aquí.', k: 'NXDOMAIN', bad: true },
      { w: [1, 0], t: 'No existe.', d: 'Es una respuesta válida: DNS funciona. El problema es el nombre.', k: 'NXDOMAIN', bad: true }] },
  ];
}
