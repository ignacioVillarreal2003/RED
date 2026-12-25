import { Component } from '@angular/core';
import { KIT, Part } from '../ui/kit';
import { CrimpLab } from '../labs/crimp-lab';

@Component({ selector: 'page-utp', imports: [KIT, CrimpLab], templateUrl: './cable-de-par-trenzado.html' })
export class Page {
  marca: Part[] = [
    { t: 'CAT 6A', n: 'Categoría', d: 'Qué rendimiento está certificado. La 6A admite 10 Gbps a 100 metros.' },
    { t: 'U/FTP', n: 'Blindaje', d: 'Antes de la barra, el blindaje de todo el cable. Después, el de cada par. U es «sin blindaje» y F, una lámina de metal. Este no tiene uno general, pero sí uno por par.' },
    { t: '4PR', n: 'Pares', d: 'Cuatro pares, es decir, ocho hilos.' },
    { t: '23AWG', n: 'Grosor del hilo', d: 'Es una escala invertida: a menor número, más grueso. Un hilo grueso pierde menos señal.' },
    { t: 'LSZH', n: 'Material de la cubierta', d: 'En un incendio produce poco humo y sin halógenos. Se exige en muchos edificios públicos.' },
  ];
}
