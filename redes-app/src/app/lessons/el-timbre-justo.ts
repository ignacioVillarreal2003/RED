import { Component } from '@angular/core';
import { KIT } from '../ui/kit';
import { TIMBRE } from '../viz/m204';
import { VizPlayer } from '../viz/player';
import { Tries } from '../viz/tries';

@Component({ selector: 'page-timbre-justo', imports: [KIT, VizPlayer, Tries], templateUrl: './el-timbre-justo.html' })
export class Page {
  viz = TIMBRE;
  tries: [string, string][] = [
    ['Con ARP, pregunta una sola vez. ¿Cuántos equipos trabajaron?', 'Los 39, para que contestara uno. Las otras 38 interrupciones no le sirvieron a nadie.'],
    ['Pasa a nodo solicitado y repite la pregunta.', 'La trama recorre los mismos cables, pero solo se levanta un equipo. Las demás tarjetas la descartaron mirando la MAC de destino, sin avisarle al sistema.'],
    ['Activa «Dos equipos terminan igual» y pregunta otra vez.', 'Se despiertan dos. El segundo compara la dirección completa y la descarta. Una coincidencia cuesta una interrupción, no un error.'],
    ['Deja las preguntas corriendo medio minuto con cada método y compara las interrupciones inútiles.', 'Con ARP crecen de a 38 por pregunta. Con nodo solicitado se quedan en cero, o casi. La diferencia crece con el tamaño de la red.'],
  ];
}
