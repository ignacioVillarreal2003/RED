import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { SwitchFrontLab } from '../labs/switch-front-lab';

@Component({ selector: 'page-frente-switch', imports: [KIT, SwitchFrontLab], templateUrl: './el-frente-de-un-switch.html' })
export class Page {
  salida = `S2# show interfaces status

Port         Name          Status       Vlan  Duplex  Speed Type
Gi1/0/1      Recepcion     connected    11    a-full a-1000 10/100/1000BaseTX
Gi1/0/2                    notconnect   1       auto   auto 10/100/1000BaseTX
Gi1/0/3      Impresora     connected    11    a-full  a-100 10/100/1000BaseTX
Gi1/0/4      Sin uso       disabled     999     auto   auto 10/100/1000BaseTX`;
}
