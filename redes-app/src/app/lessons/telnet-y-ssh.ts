import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { VtyLab } from '../labs/vty-lab';

@Component({ selector: 'page-telnet-y-ssh', imports: [KIT, VtyLab], templateUrl: './telnet-y-ssh.html' })
export class Page {
  code = `$ ssh tecnico@192.168.2.2
The authenticity of host '192.168.2.2' can't be established.
ED25519 key fingerprint is SHA256:(huella del servidor).
Are you sure you want to continue connecting (yes/no)? yes
tecnico@192.168.2.2's password:
tecnico@servidor:~$ `;
}
