import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { RUMOR } from '../viz/m14';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-el-rumor-que-cuenta-hasta-16', imports: [KIT, VizPlayer, Tries], templateUrl: './el-rumor-que-cuenta-hasta-16.html' })
export class Page {
  viz = RUMOR;
  tries: [string, string][] = [
    ['Corta la red sin el horizonte dividido. ¿Hasta dónde sube la distancia?', 'Hasta 16. Cada router cree que el otro conoce un camino, y los dos van sumando uno. En 16 el protocolo se rinde.'],
    ['Repara, activa el horizonte dividido y corta otra vez.', 'En dos rondas lo saben todos. Alcanzó con no devolver una noticia a quien la contó.'],
    ['Mira el tiempo equivalente en un equipo real.', 'Con avisos cada 30 segundos, son varios minutos de paquetes que giran en círculo.'],
  ];
}
