import { Component, computed, signal } from '@angular/core';
import { ICONS, IconName } from '../ui/icons';

const M: [IconName, string][] = [['splitter', 'Panel'], ['stack', 'Multiplexor'], ['switch', 'Switch óptico'], ['stack', 'Multiplexor'], ['splitter', 'Panel']];
/** Un enlace punto a punto lógico, con y sin los equipos del proveedor a la vista. */
@Component({
  selector: 'lab-cloud',
  template: `<div class="lab"><div class="row" role="group" aria-label="Vista"><button class="btn" type="button" [attr.aria-pressed]="!open()" (click)="open.set(false)">Lo que ven los routers</button><button class="btn" type="button" [attr.aria-pressed]="open()" (click)="open.set(true)">Lo que hay en el camino</button></div>
    <svg viewBox="0 0 640 210" role="img" [attr.aria-label]="open() ? 'Dos routers unidos a través de cinco equipos del proveedor' : 'Dos routers unidos por un enlace directo'">
      <line x1="60" y1="90" x2="580" y2="90" [class.v]="!open()" />
      @if (open()) { <rect class="pv" x="112" y="30" width="416" height="140" rx="16" /><text class="s" x="320" y="193" text-anchor="middle">Red del proveedor</text><line x1="60" y1="90" x2="580" y2="90" />
        @for (m of M; track $index) { <g [attr.transform]="'translate(' + (160 + $index * 80) + ' 90)'"><rect class="b" x="-26" y="-26" width="52" height="52" rx="10" /><path transform="translate(-17 -17) scale(.85)" [attr.d]="I[m[0]]" /></g> } }
      @for (r of [[50, 'Abuya'], [590, 'Lagos']]; track r[1]) { <g [attr.transform]="'translate(' + r[0] + ' 90)'"><rect class="b on" x="-32" y="-32" width="64" height="64" rx="12" /><path transform="translate(-20 -20)" [attr.d]="I.router" /><text y="54" text-anchor="middle">{{ r[1] }}</text></g> }
      <g class="f"><rect x="-26" y="-13" width="52" height="26" rx="6" /><text class="w" y="5" text-anchor="middle">Trama</text></g></svg>
    <p class="say" aria-live="polite">{{ msg() }}</p></div>`,
  styles: `svg{display:block;width:100%;height:auto;margin:1rem 0 .6rem}line{stroke:var(--acc);stroke-width:4}.pv{fill:color-mix(in oklab,var(--ink-2) 14%,var(--soft));stroke:var(--ink-2);stroke-dasharray:6 6}.b{fill:var(--bg);stroke:var(--ink-2);stroke-width:1.5}.on{stroke:var(--acc);stroke-width:2.5}path{fill:none;stroke:var(--ink);stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}svg text{font-size:15px;font-weight:600}.s{fill:var(--ink-2)}
    .f rect{fill:var(--p2)}svg .w{fill:var(--bg)}.f{transform:translate(110px,90px);animation:go 3.6s linear infinite}@keyframes go{0%{transform:translate(108px,90px);opacity:0}6%{opacity:1}94%{opacity:1}100%{transform:translate(532px,90px);opacity:0}}@media(prefers-reduced-motion:reduce){.f{animation:none;transform:translate(320px,40px)}}@media(max-width:680px){svg text{font-size:27px}.f rect{x:-46px;y:-20px;width:92px;height:40px}svg .w{font-size:27px;transform:translateY(4px)}}`,
})
export class CloudLab {
  protected readonly I = ICONS;
  protected readonly M = M;
  protected readonly open = signal(false);
  protected readonly msg = computed(() => this.open() ? 'Entre los dos hay cientos de kilómetros y equipos que no figuran en la configuración de nadie. Repiten o conmutan la señal, pero no leen la trama ni la dirigen.' : 'Lo que uno envía llega al otro, y no puede llegar a nadie más. Para la capa de enlace, los dos routers son vecinos.');
}
