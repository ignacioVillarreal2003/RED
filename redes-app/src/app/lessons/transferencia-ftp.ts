import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { StepCase, StepNode, StepsLab } from '../labs/steps-lab';

@Component({ selector: 'page-transferencia-ftp', imports: [KIT, StepsLab], templateUrl: './transferencia-ftp.html' })
export class Page {
  nodes: StepNode[] = [{ n: 'Cliente FTP', s: 'Tu computadora' }, { n: 'Firewall', s: 'Bloquea lo que entra sin pedirlo' }, { n: 'Servidor FTP', s: 'Puerto 21' }];
  cases: StepCase[] = [
    { n: 'Modo activo', steps: [
      { w: [0, 2], t: 'Se abre la conexión de control.', d: 'La inicia el cliente. Por aquí viajan el usuario, la contraseña y las órdenes.', k: 'cliente:5310 → servidor:21' },
      { w: [0, 2], t: '«Conéctate conmigo».', d: 'El cliente informa en qué puerto espera los datos y pide un archivo.', k: 'PORT 5311, RETR bienvenida.txt' },
      { w: [2, 1], t: 'El firewall la bloquea.', d: 'El servidor intenta abrir la conexión de datos desde su puerto 20. Desde la red del cliente, parece un desconocido que quiere entrar.', k: 'servidor:20 → cliente:5311', bad: true }] },
    { n: 'Modo pasivo', steps: [
      { w: [0, 2], t: 'Se abre la conexión de control.', d: 'Igual que en el otro modo.', k: 'cliente:5310 → servidor:21' },
      { w: [0, 2], t: '«Dime adónde conectarme».', d: 'El servidor responde con un puerto alto, elegido por él.', k: 'PASV: usa el puerto 50112' },
      { w: [0, 1, 2], t: 'El cliente abre la segunda.', d: 'Las dos conexiones salen de la red del cliente, así que el firewall las permite.', k: 'cliente:5311 → servidor:50112' },
      { w: [2, 0], t: 'Se transfiere el archivo.', d: 'Al terminar, esta conexión se cierra. La de control sigue abierta para la próxima orden.', k: 'bienvenida.txt' }] },
  ];
}
