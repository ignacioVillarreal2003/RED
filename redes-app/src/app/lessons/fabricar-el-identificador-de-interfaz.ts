import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { EuiLab } from '../labs/eui-lab';

@Component({ selector: 'page-eui', imports: [KIT, EuiLab], templateUrl: './fabricar-el-identificador-de-interfaz.html' })
export class Page {
  viejo = `IPv6 Address. . . . . . . . . . . : 2001:db8:50:11:fe99:47ff:fe75:cee0
Link-local IPv6 Address . . . . . : fe80::fe99:47ff:fe75:cee0%12
Default Gateway . . . . . . . . . : fe80::1%12`;
  nuevo = `IPv6 Address. . . . . . . . . . . : 2001:db8:50:11:50a5:8a35:a5bb:66e1
Link-local IPv6 Address . . . . . : fe80::50a5:8a35:a5bb:66e1%12
Default Gateway . . . . . . . . . : fe80::1%12`;
}
