import { Component } from '@angular/core';
import { KIT, Bar, Part } from '../ui/kit';
import { SpectrumLab } from '../labs/spectrum-lab';
import { CableLab } from '../labs/cable-lab';
import { TwistLab } from '../labs/twist-lab';

@Component({ selector: 'page-tecnologias', imports: [KIT, SpectrumLab, CableLab, TwistLab], templateUrl: './tecnologias-del-hogar.html' })
export class Page {
  ondas: Bar[] = [{ n: 'Radio FM, 100 MHz', v: 300, t: '3 m' }, { n: 'Wi-Fi, 2.4 GHz', v: 12.5, t: '12.5 cm' }, { n: 'Wi-Fi, 5 GHz', v: 6, t: '6 cm' }, { n: 'Wi-Fi, 60 GHz', v: .5, t: '5 mm' }];
  cats: Bar[] = [{ n: 'Categoría 5e', v: 1, t: '1 Gbps' }, { n: 'Categoría 6', v: 10, t: '10 Gbps' }, { n: 'Categoría 6A', v: 10, t: '10 Gbps' }, { n: 'Categoría 8', v: 40, t: '40 Gbps' }];
  hilos: Part[] = [
    { t: '1', c: 2, n: 'Blanco y naranja', d: 'Forma el par naranja con el contacto 2.' }, { t: '2', c: 2, n: 'Naranja', d: 'Completa el par naranja.' },
    { t: '3', c: 3, n: 'Blanco y verde', d: 'Forma el par verde, pero su compañero está en el contacto 6.' }, { t: '4', c: 1, n: 'Azul', d: 'Forma el par azul con el contacto 5, en el centro del conector.' },
    { t: '5', c: 1, n: 'Blanco y azul', d: 'Completa el par azul.' }, { t: '6', c: 3, n: 'Verde', d: 'Completa el par verde. Que el 3 y el 6 vayan juntos aunque no estén contiguos es lo que más se olvida.' },
    { t: '7', c: 4, n: 'Blanco y marrón', d: 'Forma el par marrón con el contacto 8.' }, { t: '8', c: 4, n: 'Marrón', d: 'Completa el par marrón. Con 1 Gbps se usan los cuatro pares a la vez.' },
  ];
}
