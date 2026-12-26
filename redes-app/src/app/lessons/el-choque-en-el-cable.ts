import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { CHOQUE } from '../viz/m202';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-choque-cable', imports: [KIT, VizPlayer, Tries], templateUrl: './el-choque-en-el-cable.html' })
export class Page {
  viz = CHOQUE;
  tries: [string, string][] = [
    ['Deja 2400 m y 64 bytes. ¿A llega a enterarse?', 'Sí, y con margen. A sigue enviando durante 51.2 µs, y la noticia vuelve en 23. Los 64 bytes se calcularon para el peor caso, que también incluye repetidores.'],
    ['Sin cambiar nada más, baja la trama a 16 bytes.', 'A termina en 12.8 µs, mucho antes de que vuelva la noticia. Da la trama por entregada. Por eso Ethernet no permite tramas tan cortas y les agrega relleno.'],
    ['Vuelve a 64 bytes y busca el largo máximo del cable.', 'El límite está un poco por encima de 5000 metros. Con esa distancia, ida y vuelta suman lo mismo que dura la trama. La norma fijó 2500 para dejar lugar a los repetidores.'],
    ['Pasa a 100 Mbps sin tocar el cable.', 'La trama dura diez veces menos y A ya no se entera. Tendrías que acortar el cable diez veces. Es el precio que pagó cada aumento de velocidad, hasta que llegaron los switches.'],
  ];
}
