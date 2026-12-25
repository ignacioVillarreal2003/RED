import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { AIRE } from '../viz/m03';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-turnos-en-el-aire', imports: [KIT, VizPlayer, Tries], templateUrl: './turnos-en-el-aire.html' })
export class Page {
  viz = AIRE;
  tries: [string, string][] = [
    ['Pasa de 2 a 10 equipos. ¿Cuánto tiempo útil queda?', 'Baja, porque hay más choques y más esperas. Por eso un Wi-Fi con muchos equipos rinde menos aunque casi nadie descargue.'],
    ['Activa los dos grupos que no se oyen. ¿Qué cambia?', 'Se entregan menos mensajes y se pierde más tiempo en choques. Cada grupo escucha silencio y habla encima del otro. El choque ocurre en el punto de acceso, que está en el medio.'],
    ['Ahora agrega el pedido de permiso.', 'Los choques cuestan mucho menos, porque chocan mensajes cortos. El permiso del punto de acceso lo oyen todos y los demás se callan.'],
  ];
}
