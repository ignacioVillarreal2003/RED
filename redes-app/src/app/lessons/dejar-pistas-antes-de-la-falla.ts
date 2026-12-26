import { Component } from '@angular/core';
import { Bar, KIT } from '../ui/kit';

@Component({ selector: 'page-dejar-pistas', imports: [KIT], templateUrl: './dejar-pistas-antes-de-la-falla.html' })
export class Page {
  syslog = `Mar 14 03:12:07.418: %LINK-3-UPDOWN: Interface GigabitEthernet0/1, changed state to down
Mar 14 03:12:08.420: %LINEPROTO-5-UPDOWN: Line protocol on Interface GigabitEthernet0/1, changed state to down
Mar 14 03:12:41.006: %LINK-3-UPDOWN: Interface GigabitEthernet0/1, changed state to up
Mar 14 09:55:30.212: %SYS-5-CONFIG_I: Configured from console by musa on vty0 (10.50.11.21)`;
  conf = `R9(config)# ntp server 10.50.99.10
R9(config)# service timestamps log datetime msec
R9(config)# logging buffered 64000
R9(config)# logging host 10.50.99.12
R9(config)# logging trap informational`;
  cruce = `03:12:07  R9        Gi0/1 cae
03:12:08  UPS sede  sin entrada de energía
03:12:41  R9        Gi0/1 vuelve
03:12:44  UPS sede  entrada normal`;
  bars: Bar[] = [{ n: '99 %', v: 87.6, t: '87.6 horas al año' }, { n: '99.9 %', v: 8.76, t: '8.8 horas al año' }, { n: '99.99 %', v: .876, t: '53 minutos al año' }];
}
