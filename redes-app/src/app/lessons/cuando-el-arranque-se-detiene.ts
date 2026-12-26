import { Component } from '@angular/core';
import { Actor, KIT, Msg } from '../ui/kit';

@Component({ selector: 'page-arranque-detenido', imports: [KIT], templateUrl: './cuando-el-arranque-se-detiene.html' })
export class Page {
  ver = `R9# show version | include register
Configuration register is 0x2102`;
  rommon = `rommon 1 > confreg 0x2142
rommon 2 > reset`;
  clave = `Router> enable
Router# copy startup-config running-config
R9# configure terminal
R9(config)# enable secret NUEVA-CLAVE
R9(config)# interface gigabitethernet 0/0/0
R9(config-if)# no shutdown
R9(config-if)# exit
R9(config)# config-register 0x2102
R9(config)# end
R9# copy running-config startup-config`;
  sistema = `R9# show flash:
R9# copy tftp: flash:
R9# verify /md5 flash:sistema-nuevo.bin
R9# configure terminal
R9(config)# boot system flash:sistema-nuevo.bin
R9(config)# boot system flash:sistema-actual.bin
R9(config)# end
R9# copy running-config startup-config
R9# reload`;
  actors: Actor[] = [{ label: 'R9', icon: 'router' }, { label: 'Servidor TFTP', icon: 'server' }];
  msgs: Msg[] = [
    { from: 0, to: 1, label: 'Pido sistema.bin', text: 'R9 envía el nombre del archivo por UDP, al puerto 69. No hay usuario ni contraseña.' },
    { from: 1, to: 0, label: 'Bloque 1', text: 'El servidor envía un bloque de 512 bytes, el tamaño clásico, y se detiene.' },
    { from: 0, to: 1, label: 'Recibí el 1', text: 'Hasta que no llega esta confirmación, no sale el bloque siguiente.' },
    { from: 1, to: 0, label: 'Bloque 2', text: 'Así, de a uno. Un bloque de menos de 512 bytes avisa que es el último.' },
  ];
}
