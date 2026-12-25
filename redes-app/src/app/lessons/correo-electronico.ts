import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { PopimapLab } from '../labs/popimap-lab';
import { StepCase, StepNode, StepsLab } from '../labs/steps-lab';

@Component({ selector: 'page-correo-electronico', imports: [KIT, PopimapLab, StepsLab], templateUrl: './correo-electronico.html' })
export class Page {
  nodes: StepNode[] = [{ n: 'Emisor', s: 'ana@hospital.example' }, { n: 'Servidor A', s: 'hospital.example' }, { n: 'Servidor B', s: 'cisco.com' }, { n: 'Destinatario', s: 'recipient@cisco.com' }];
  cases: StepCase[] = [
    { n: 'A otro dominio', steps: [
      { w: [0, 1], t: 'El emisor entrega el mensaje.', d: 'Su programa se lo da a su propio servidor, no al del destinatario.', k: 'SMTP   Para: recipient@cisco.com' },
      { w: [1], t: '«Debo reenviarlo».', d: 'El servidor mira lo que hay después de la @. No es su dominio, así que pregunta a DNS quién recibe el correo de cisco.com.', k: '¿Registro MX de cisco.com?' },
      { w: [1, 2], t: 'De servidor a servidor.', d: 'También con SMTP. Si el otro no responde, el mensaje espera y se intenta más tarde.', k: 'SMTP, puerto 25' },
      { w: [2], t: '«Es para uno de mis buzones».', d: 'Lo guarda hasta que su dueño lo pida. El destinatario puede tener la computadora apagada.', k: 'Buzón: recipient' },
      { w: [2, 3], t: 'El destinatario lo lee.', d: 'Aquí cambia el protocolo: es el cliente quien va a buscarlo.', k: 'IMAP o POP3' }] },
    { n: 'Al mismo dominio', steps: [
      { w: [0, 1], t: 'El emisor entrega el mensaje.', d: 'Va dirigido a otra persona del hospital.', k: 'SMTP   Para: luis@hospital.example' },
      { w: [1], t: 'Se queda aquí.', d: 'El buzón es de este servidor. No hace falta reenviar nada.', k: 'Buzón: luis' }] },
    { n: 'Buzón inexistente', steps: [
      { w: [0, 1], t: 'El emisor entrega el mensaje.', d: 'Escribió mal la primera parte de la dirección.', k: 'SMTP   Para: recipeint@cisco.com' },
      { w: [1, 2], t: 'El dominio existe, el buzón no.', d: 'El servidor B lo rechaza.', k: '550 Usuario desconocido', bad: true },
      { w: [1, 0], t: 'El correo rebota.', d: 'El servidor A avisa al emisor. Conviene leer ese aviso: suele decir la causa.', k: 'Mensaje no entregado', bad: true }] },
  ];
}
