import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { LUGARES } from '../viz/m204';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-muchos-lugares', imports: [KIT, VizPlayer, Tries], templateUrl: './una-direccion-muchos-lugares.html' })
export class Page {
  viz = LUGARES;
  tries: [string, string][] = [
    ['Mira el router X. Está dibujado cerca de Londres. ¿Quién le contesta?', 'Lagos. X no tiene un enlace hacia arriba: su único camino sale por abajo. La red cuenta saltos y costos, no centímetros en el mapa.'],
    ['Apaga el servidor de Lagos.', 'Sus routers pasan a Londres o a Tokio y el promedio de saltos sube. El servicio sigue, un poco más lento. Nadie tuvo que cambiar una dirección.'],
    ['Deja encendido solo Tokio.', 'Todo funciona con un único servidor, que recibe el trabajo de tres. Anycast evita el corte, y no evita la sobrecarga.'],
    ['Apaga los tres y vuelve a encender uno.', 'Sin ningún anuncio no hay ruta. Al volver uno, la red lo encuentra sola. Es la manera en que se agregan y retiran servidores sin avisar a los clientes.'],
  ];
}
