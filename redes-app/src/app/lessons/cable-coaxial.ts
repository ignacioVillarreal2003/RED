import { Component } from '@angular/core';
import { Era, KIT, Part } from '../ui/kit';
import { PeelLab } from '../labs/peel-lab';
import { BusLab } from '../labs/bus-lab';

@Component({ selector: 'page-coaxial', imports: [KIT, PeelLab, BusLab], templateUrl: './cable-coaxial.html' })
export class Page {
  bandas: Part[] = [
    { t: 'Subida', n: 'Datos que envías', d: 'Ocupa la parte más baja y suele ser angosta. Por eso muchas conexiones por cable suben mucho más lento de lo que bajan.', w: 1 },
    { t: 'Televisión', n: 'Canales de TV', d: 'Cada grupo de canales viaja en su propia frecuencia. El decodificador sintoniza la que le interesa, como una radio.', w: 3 },
    { t: 'Bajada', n: 'Datos que recibes', d: 'El módem de cable escucha varias de estas frecuencias a la vez y suma sus capacidades.', w: 3 },
  ];
  eras: Era[] = [
    { y: '1880', t: 'La patente', d: 'El inglés Oliver Heaviside patenta la idea de poner un conductor dentro de otro.' },
    { y: '1956', t: 'El océano', d: 'El primer cable telefónico transatlántico, TAT-1, es coaxial. Transporta unas pocas decenas de llamadas a la vez.' },
    { y: '1980', t: 'Ethernet', d: 'La primera Ethernet comercial usa un coaxial grueso que todas las computadoras comparten.' },
    { y: '1990', t: 'El relevo', d: 'Se publica la versión para par trenzado. En pocos años desplaza al coaxial de las oficinas.' },
    { y: 'Hoy', t: 'La última milla', d: 'Sigue en uso en la televisión por cable, los sistemas satelitales y las antenas.' },
  ];
}
