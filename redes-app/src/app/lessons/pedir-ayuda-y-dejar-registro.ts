import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { ReportLab } from '../labs/report-lab';

@Component({ selector: 'page-pedir-ayuda', imports: [KIT, ReportLab], templateUrl: './pedir-ayuda-y-dejar-registro.html' })
export class Page {
  orden = `Informe     4127, nivel 2
Cliente     Sucursal Abuja. Contacto: Halimah
Problema    Seis cámaras sin alimentación en S9
Hecho       Nivel 1: reinicio del puerto, sin cambios
            Nivel 1: una cámara funciona con su alimentador
Pendiente   Cambiar S9 en el lugar
Llevar      Un switch igual, la configuración guardada,
            cable de consola`;
}
