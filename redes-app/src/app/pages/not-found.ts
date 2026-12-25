import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `<h1>Esta ruta no lleva a ningún nodo</h1><p>La dirección no corresponde a ninguna página. Vuelve al <a routerLink="/">inicio</a> o busca el tema con Ctrl K.</p>`,
  styles: `:host{display:block;max-width:44rem;padding:4rem 1.5rem}h1{font-size:2.4rem}`,
})
export class NotFound {}
