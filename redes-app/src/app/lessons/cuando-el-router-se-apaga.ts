import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { RELEVO } from '../viz/m205';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-router-apaga', imports: [KIT, VizPlayer, Tries], templateUrl: './cuando-el-router-se-apaga.html' })
export class Page {
  viz = RELEVO;
  tries: [string, string][] = [
    ['Apaga R1 y mide el corte.', 'Entre 8 y 38 segundos, según cuánto hacía que PC1 había confirmado a R1. Pasa por demora y prueba, y entonces cambia a R2.'],
    ['Vuelve a encender R1. ¿PC1 regresa?', 'No. R2 funciona y no hay motivo para cambiar. Regresará si R2 deja de contestar.'],
    ['Desactiva la comprobación y apaga R1.', 'PC1 sigue enviando a un router que no existe. Solo lo abandona cuando vence su último anuncio, 30 minutos después.'],
    ['Con la comprobación activa, apaga los dos y enciende uno.', 'PC1 alterna entre los dos sin parar. Cuando uno vuelve, lo encuentra en pocos segundos.'],
  ];
}
