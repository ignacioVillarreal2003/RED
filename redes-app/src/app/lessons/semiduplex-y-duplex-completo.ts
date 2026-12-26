import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { TwoWayLab } from '../labs/two-way-lab';

@Component({ selector: 'page-duplex-completo', imports: [KIT, TwoWayLab], templateUrl: './semiduplex-y-duplex-completo.html' })
export class Page {
  salida = `S2# show interfaces status
Port      Name       Status       Vlan  Duplex  Speed  Type
Fa0/1     PC-TI      connected    1     a-full  a-100  10/100BaseTX
Fa0/2     Impresora  connected    1     a-half  a-100  10/100BaseTX
Fa0/3     Camara     connected    1     half    10     10/100BaseTX`;
}
