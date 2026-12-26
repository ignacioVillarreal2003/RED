import { Component } from '@angular/core';
import { KIT, Part } from '../ui/kit';
import { NormLab } from '../labs/norm-lab';

@Component({ selector: 'page-estandares-fisicos', imports: [KIT, NormLab], templateUrl: './estandares-y-componentes-fisicos.html' })
export class Page {
  layers: Part[] = [
    { t: 'Aplicación', n: 'Aplicación: software', d: 'HTTP, DNS y otros protocolos. Los define el IETF en documentos públicos llamados RFC.', c: 1 },
    { t: 'Transporte', n: 'Transporte: software', d: 'TCP y UDP, también del IETF. Se cambian con una actualización del sistema.', c: 1 },
    { t: 'Red', n: 'Red: software', d: 'IP, del IETF. En los routers grandes, chips especiales ejecutan ese mismo acuerdo.', c: 1 },
    { t: 'Enlace', n: 'Enlace de datos: software y hardware', d: 'La frontera. Una parte es un controlador del sistema y otra está dentro de la placa. La define sobre todo el IEEE.', c: 3 },
    { t: 'Física', n: 'Física: hardware', d: 'Circuitos, cables, conectores y señales. IEEE, TIA, ISO, ITU y otros. No se actualiza: se reemplaza.', c: 2 },
  ];
}
