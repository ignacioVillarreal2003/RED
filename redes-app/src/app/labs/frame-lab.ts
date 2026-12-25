import { Component, computed, signal } from '@angular/core';
import { Player } from '../ui/player';

const S = [['Tu red', 'PC', 'Router de casa', '192.168.0.10'], ['Red del proveedor', 'Router de casa', 'Router del ISP', '198.51.100.7'], ['Red del destino', 'Router del destino', 'Servidor', '198.51.100.7']];
/** En cada tramo cambian las direcciones MAC; la IP de destino se conserva. */
@Component({
  selector: 'lab-frame',
  imports: [Player],
  template: `<div class="lab"><div class="hop">@for (s of S; track s[0]; let i = $index) { <span [class.on]="i === at()">{{ s[0] }}</span> }</div>
    <div class="f"><p>Sobre exterior: trama</p><dl><div class="ch"><dt>MAC de origen</dt><dd>{{ c()[1] }}</dd></div><div class="ch"><dt>MAC de destino</dt><dd>{{ c()[2] }}</dd></div></dl>
      <div class="k"><p>Sobre interior: paquete IP</p><dl><div [class.ch]="at() === 1"><dt>IP de origen</dt><dd class="num">{{ c()[3] }}</dd></div><div><dt>IP de destino</dt><dd class="num">203.0.113.10</dd></div></dl><div class="d">Tus datos</div></div></div>
    <app-player [total]="3" [(at)]="at" />
    <p class="say" aria-live="polite">{{ T[at()] }}</p></div>`,
  styles: `.hop{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin-bottom:1rem;text-align:center;line-height:1.3}.hop span{border-top:4px solid var(--line);padding-top:.4rem;color:var(--ink-2)}.hop .on{border-color:var(--acc);color:var(--ink);font-weight:650}.f{border:2px solid var(--ink-2);border-radius:12px;padding:1rem;margin-bottom:1rem}.k{border:2px solid var(--acc);background:var(--bg);border-radius:10px;padding:1rem;margin-top:.9rem}p{font-weight:650}dl{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;margin:.4rem 0 0!important}dt{font-size:.9rem;font-weight:400!important;color:var(--ink-2);margin:0!important}dd{overflow-wrap:anywhere}.ch dd{color:var(--acc);font-weight:650}.d{margin-top:.8rem;border-radius:8px;background:var(--tint);padding:.7rem;text-align:center}.say{font-weight:400}`,
})
export class FrameLab {
  protected readonly S = S;
  protected readonly at = signal(0);
  protected readonly c = computed(() => S[this.at()]);
  protected readonly T = ['La PC ve que el destino está en otra red, así que dirige la trama a la MAC del router. La IP de destino ya es la del servidor.', 'El router quita el sobre exterior y pone uno nuevo para el tramo siguiente. Como además es un router doméstico, cambia la IP privada de origen por la pública (NAT). La de destino no se toca.', 'Después de varios saltos, el último router dirige la trama a la MAC del servidor. Es el único tramo en el que la MAC y la IP de destino señalan al mismo equipo.'];
}
