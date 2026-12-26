import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { AskFirstLab } from '../labs/ask-first-lab';

@Component({ selector: 'page-preguntar-antes', imports: [KIT, AskFirstLab], templateUrl: './preguntar-antes-de-tocar.html' })
export class Page {
  nota = `Fecha       14 de marzo, 10:40
Avisó       Ana, sala 2
Síntoma     Cuatro PC sin enlace desde las 10:15
Probado     Reinicio de las PC: sin cambios
            Luz del puerto en S9: apagada en los cuatro
            Otro cable en Fa0/5: enciende
Causa       Cables aplastados al mover los escritorios
Solución    Cuatro cables nuevos, por la canaleta
Prevención  Avisar a TI antes de mover muebles`;
}
