import { Component, computed, signal } from '@angular/core';
import { Player } from '../ui/player';

const S = [{ n: 'PC', ip: '192.168.1.15' }, { n: 'Router 1', ip: '' }, { n: 'Router 2', ip: '' }, { n: 'Servidor', ip: '10.1.9.20' }];
const F = [['PC', 'Router 1, lado de la PC'], ['Router 1, lado del enlace', 'Router 2, lado del enlace'], ['Router 2, lado del servidor', 'Servidor']];
/** Un paquete cruza dos routers: la trama se rehace en cada tramo y el paquete se conserva. */
@Component({
  selector: 'lab-relay',
  imports: [Player],
  template: `<div class="lab"><ol class="st">@for (s of S; track s.n; let i = $index) { <li [class.now]="pos() === i"><b>{{ s.n }}</b><span class="num">{{ s.ip }}</span></li> }</ol>
    <div class="fr" [class.open]="!onWire()"><p class="c">{{ onWire() ? 'Trama del tramo ' + (leg() + 1) : 'Sin trama: el router la quitó' }}</p>
      @if (onWire()) { <dl><div><dt>MAC de origen</dt><dd class="ch">{{ F[leg()][0] }}</dd></div><div><dt>MAC de destino</dt><dd class="ch">{{ F[leg()][1] }}</dd></div></dl> }
      <div class="pk"><p class="c">Paquete</p><dl><div><dt>IP de origen</dt><dd class="num">{{ S[0].ip }}</dd></div><div><dt>IP de destino</dt><dd class="num">{{ S[3].ip }}</dd></div><div><dt>TTL</dt><dd class="num">{{ ttl() }}</dd></div></dl></div></div>
    <app-player [total]="6" [(at)]="at" [delay]="3200" />
    <p class="say" aria-live="polite"><strong>{{ M[at()][0] }}</strong> {{ M[at()][1] }}</p></div>`,
  styles: `.st{list-style:none;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.5rem;padding:0!important;margin:0 0 1rem!important}.st li{margin:0!important;border:2px solid var(--line);background:var(--bg);border-radius:10px;padding:.6rem .7rem;display:grid;line-height:1.35;align-content:start}.st li::before{content:none!important}.st span{font-size:.86rem;color:var(--ink-2)}.st .now{border-color:var(--acc);background:var(--tint)}.fr{border:3px solid var(--acc);border-radius:14px;padding:.9rem;margin-bottom:1rem}.fr.open{border-style:dashed;border-color:var(--ink-2)}.c{margin:0 0 .4rem!important;font-weight:650}.pk{border:2px solid var(--line);background:var(--bg);border-radius:10px;padding:.8rem}dl{display:flex;flex-wrap:wrap;gap:.5rem 2rem;margin:0 0 .8rem!important}.pk dl{margin:0!important}dt{margin:0!important;font-weight:400!important;font-size:.9rem;color:var(--ink-2)}dd{margin:0!important}.ch{color:var(--acc);font-weight:650}@media(max-width:560px){.st{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:360px){.st li{padding:.5rem .4rem}.st span{font-size:.78rem;letter-spacing:-.03em}}`,
})
export class RelayLab {
  protected readonly S = S; protected readonly F = F;
  protected readonly at = signal(0);
  protected readonly pos = computed(() => [0, 1, 1, 2, 2, 3][this.at()]);
  protected readonly leg = computed(() => [0, 0, 1, 1, 2, 2][this.at()]);
  protected readonly onWire = computed(() => this.at() % 2 === 0 || this.at() === 5);
  protected readonly ttl = computed(() => [128, 128, 127, 127, 126, 126][this.at()]);
  protected readonly M = [
    ['Sale de la PC.', 'El destino está en otra red. La trama va dirigida a la puerta de enlace; el paquete, al servidor.'],
    ['Router 1 abre la trama.', 'Era para él, así que la quita. Mira la IP de destino y consulta su tabla: el siguiente salto es Router 2.'],
    ['Arma una trama nueva.', 'Tiene otras direcciones MAC, las de este tramo. El paquete es el mismo, con un TTL menos.'],
    ['Router 2 repite el trabajo.', 'Quita la trama y consulta su tabla. Esta vez, la red de destino está conectada directamente a él.'],
    ['Último tramo.', 'Averigua con ARP la MAC del servidor y arma la tercera trama.'],
    ['Llega al servidor.', 'Fueron tres tramas distintas para un solo paquete. Las direcciones IP no cambiaron en ningún momento.'],
  ];
}
