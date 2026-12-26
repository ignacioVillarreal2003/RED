import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { BootPathLab } from '../labs/boot-path-lab';

@Component({ selector: 'page-arranque-router', imports: [KIT, BootPathLab], templateUrl: './como-arranca-un-router.html' })
export class Page {
  mensajes = `Located isr4300-universalk9.bin
#################################################
Validate package: SHA-1 hash:
        calculated 4155409B:CC0DB23E:6D72A6AE:EA887F82:AC94DC6A
        expected   4155409B:CC0DB23E:6D72A6AE:EA887F82:AC94DC6A
RSA Signed RELEASE Image Signature Verification Successful.
Image validated

Press RETURN to get started!

R9>`;
}
