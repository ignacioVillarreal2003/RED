import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { OutageLab } from '../labs/outage-lab';
import { StepCase, StepNode, StepsLab } from '../labs/steps-lab';

@Component({ selector: 'page-interaccion-cliente-servidor', imports: [KIT, OutageLab, StepsLab], templateUrl: './interaccion-cliente-servidor.html' })
export class Page {
  nodes: StepNode[] = [{ n: 'Cliente', s: '192.168.10.15' }, { n: 'Servidor DNS', s: 'Puerto 53' }, { n: 'Servidor web', s: '172.16.10.50, puerto 80' }];
  cases: StepCase[] = [
    { n: 'Todo bien', steps: [
      { w: [0], t: 'Escribes el nombre.', d: 'El navegador es el cliente adecuado para pedir una página. Conoce el nombre, pero no la dirección.', k: 'www.learnip.com' },
      { w: [0, 1], t: 'Primero, DNS.', d: 'La red entrega paquetes a direcciones IP, no a nombres. El servidor DNS devuelve la que corresponde.', k: 'www.learnip.com = 172.16.10.50' },
      { w: [0, 2], t: 'Después, la conexión TCP.', d: 'El cliente elige un puerto de origen, el 5507. Estos dos sockets identifican toda la conversación.', k: '192.168.10.15:5507 ↔ 172.16.10.50:80' },
      { w: [0, 2], t: 'Ahora sí, la solicitud.', d: 'Viaja dentro de los datos del paquete. El servidor la entrega al programa que escucha en el puerto 80.', k: '192.168.10.15:5507 → 172.16.10.50:80   GET /' },
      { w: [2, 0], t: 'La respuesta invierte todo.', d: 'El origen pasa a ser destino. Los firewalls del camino reconocen que es la misma conversación.', k: '172.16.10.50:80 → 192.168.10.15:5507   200 OK' }] },
    { n: 'Falla DNS', steps: [
      { w: [0], t: 'Escribes el nombre.', d: 'Empieza igual que siempre.', k: 'www.learnip.com' },
      { w: [0, 1], t: 'Nadie responde.', d: 'No hay dirección, así que no se puede abrir ninguna conexión. El servidor web ni se entera.', k: '¿www.learnip.com?', bad: true }] },
    { n: 'Falla el servidor web', steps: [
      { w: [0, 1], t: 'DNS responde bien.', d: 'El nombre se tradujo sin problemas.', k: 'www.learnip.com = 172.16.10.50' },
      { w: [0, 2], t: 'La conexión no se abre.', d: 'El error es distinto: el navegador dice que el sitio rechazó la conexión o tardó demasiado.', k: '192.168.10.15:5507 → 172.16.10.50:80', bad: true }] },
  ];
}
