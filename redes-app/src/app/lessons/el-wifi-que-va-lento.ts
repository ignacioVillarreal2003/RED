import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { WifiShareLab } from '../labs/wifi-share-lab';

@Component({ selector: 'page-wifi-lento', imports: [KIT, WifiShareLab], templateUrl: './el-wifi-que-va-lento.html' })
export class Page {
  wlan = `C:\\> netsh wlan show interfaces

    SSID                   : Abuja-Oficina
    Tipo de radio          : 802.11ac
    Canal                  : 44
    Velocidad de recepción : 173.3 Mbps
    Señal                  : 82%`;
}
