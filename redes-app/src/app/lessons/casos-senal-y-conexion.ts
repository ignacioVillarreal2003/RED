import { Component } from '@angular/core';
import { KIT } from '../ui/kit';

@Component({ selector: 'page-casos-senal', imports: [KIT], templateUrl: './casos-senal-y-conexion.html' })
export class Page {
  netsh = `C:\\> netsh wlan show interfaces

    Nombre                      : Wi-Fi
    Estado                      : conectado
    SSID                        : Casa-Lopez
    BSSID                       : 3c:84:6a:10:22:f1
    Tipo de radio               : 802.11n
    Autenticación               : WPA2-Personal
    Canal                       : 6
    Velocidad de recepción (Mbps)  : 72.2
    Velocidad de transmisión (Mbps): 65
    Señal                       : 86%`;
  linux = `$ iw dev wlan0 link
Connected to 3c:84:6a:10:22:f5 (on wlan0)
        SSID: Casa-Lopez
        freq: 5180
        signal: -58 dBm
        tx bitrate: 866.7 MBit/s`;
}
