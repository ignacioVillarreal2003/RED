import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { ConnLab } from '../labs/conn-lab';
import { PatchLab } from '../labs/patch-lab';

@Component({ selector: 'page-conectores-fibra', imports: [KIT, ConnLab, PatchLab], templateUrl: './conectores-y-cables-de-fibra.html' })
export class Page {
  optica = `S1# show interfaces GigabitEthernet0/1 transceiver

          Temperatura  Voltaje  Corriente  Potencia Tx  Potencia Rx
Puerto    (Celsius)    (V)      (mA)       (dBm)        (dBm)
Gi0/1     31.2         3.29     18.4       -5.6         -31.0`;
}
