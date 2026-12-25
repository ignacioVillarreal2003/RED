import { Component } from '@angular/core';
import { KIT, Era } from '../ui/kit';
import { SpaceLab } from '../labs/space-lab';

@Component({ selector: 'page-por-que-ipv6', imports: [KIT, SpaceLab], templateUrl: './por-que-ipv6.html' })
export class Page {
  fechas: Era[] = [
    { y: '2011', t: 'APNIC', d: 'Asia y el Pacífico, en abril. Es la región con más habitantes y fue la primera en quedarse sin bloques libres.' },
    { y: '2012', t: 'RIPE NCC', d: 'Europa, Medio Oriente y Asia Central, en septiembre.' },
    { y: '2014', t: 'LACNIC', d: 'América Latina y el Caribe, en junio.' },
    { y: '2015', t: 'ARIN', d: 'América del Norte. El curso indica julio; el último bloque libre se entregó en septiembre.' },
    { y: '2020', t: 'AfriNIC', d: 'África. El curso muestra 2020 como fecha prevista.' },
  ];
}
