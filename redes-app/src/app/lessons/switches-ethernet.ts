import { Component } from '@angular/core';
import { Era, KIT } from '../ui/kit';
import { HubLab } from '../labs/hub-lab';

@Component({ selector: 'page-switches', imports: [KIT, HubLab], templateUrl: './switches-ethernet.html' })
export class Page {
  pasos: Era[] = [
    { y: '1', t: 'Crear', d: 'H1 arma una trama. En el origen pone su propia MAC, AAAA. En el destino, la de H4, DDDD.' },
    { y: '2', t: 'Recibir', d: 'La trama entra al switch por el puerto Fa0/1.' },
    { y: '3', t: 'Mirar', d: 'El switch lee la MAC de destino, DDDD. No le interesa qué hay en los datos.' },
    { y: '4', t: 'Buscar', d: 'Recorre su tabla y encuentra que DDDD está en el puerto Fa0/4.' },
    { y: '5', t: 'Reenviar', d: 'Saca la trama por Fa0/4 y por ningún otro puerto. H2 y H3 no reciben nada.' },
  ];
}
