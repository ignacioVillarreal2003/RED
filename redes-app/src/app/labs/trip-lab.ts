import { Component, computed, signal } from '@angular/core';
import { ICONS } from '../ui/icons';
import { Player } from '../ui/player';

const S = [{ n: 'www.cisco.com', ip: '64.100.0.1' }, { n: 'Empresa A', ip: '192.0.0.1' }, { n: 'Empresa B', ip: '209.165.200.1' }];
const ME = '198.51.100.8', Y = [42, 125, 208];
/** Un paquete de ida y vuelta: origen y destino se intercambian. */
@Component({
  selector: 'lab-trip',
  imports: [Player],
  template: `<div class="lab"><div class="row" role="group" aria-label="Destino">@for (s of S; track s.ip; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="k() === i" (click)="pick(i)">{{ s.n }}</button> }</div>
    <label class="check"><input type="checkbox" [checked]="from()" (change)="from.set(!from()); at.set(0)">Escribir la dirección de origen</label>
    <svg viewBox="0 0 520 250" role="img" [attr.aria-label]="msg()[0] + ' ' + msg()[1]">
      <line x1="75" y1="125" x2="250" y2="125" [class.on]="true" />@for (y of Y; track y; let i = $index) { <line x1="250" y1="125" x2="435" [attr.y2]="y" [class.on]="i === k()" /> }
      <g transform="translate(205 78) scale(2.3)"><path class="cl" [attr.d]="cloud" /></g><text x="250" y="133" text-anchor="middle">Internet</text>
      <g transform="translate(48 125)"><rect x="-28" y="-28" width="56" height="56" rx="11" /><path transform="translate(-20 -20)" [attr.d]="pc" /><text y="48" text-anchor="middle" class="nm">Tu PC</text></g>
      @for (y of Y; track y; let i = $index) { <g [attr.transform]="'translate(455 ' + y + ')'"><rect x="-26" y="-26" width="52" height="52" rx="11" [class.sel]="i === k()" /><path transform="translate(-20 -20)" [attr.d]="srv" /></g> }
      <g class="pk" [style.transform]="pos()" [class.lost]="lost()"><rect x="-19" y="-13" width="38" height="26" rx="4" /><path d="M-17 -10L0 3 17 -10" /></g></svg>
    <dl><div><dt>Origen</dt><dd class="num" [class.bad]="!from() && at() < 3">{{ at() < 3 ? (from() ? ME : 'En blanco') : from() ? S[k()].ip : '—' }}</dd></div><div><dt>Destino</dt><dd class="num" [class.bad]="lost()">{{ at() < 3 ? S[k()].ip : from() ? ME : '¿?' }}</dd></div></dl>
    <app-player [total]="5" [(at)]="at" [delay]="2600" />
    <p class="say" aria-live="polite"><strong>{{ msg()[0] }}</strong> {{ msg()[1] }}</p></div>`,
  styles: `.check{margin-top:.8rem}svg{display:block;width:100%;height:auto;margin:.8rem 0}rect{fill:var(--bg);stroke:var(--ink-2);stroke-width:2}.sel{stroke:var(--acc);stroke-width:3.5}path{fill:none;stroke:var(--ink);stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}.cl{fill:var(--bg);stroke:var(--ink-2);stroke-width:.9}line{stroke:var(--line);stroke-width:3}line.on{stroke:var(--ink-2)}text{font-size:15px}.pk{transition:transform .8s ease}.pk rect{fill:var(--acc);stroke:var(--acc)}.pk path{stroke:var(--bg);stroke-width:2.4}.lost rect{fill:var(--bad);stroke:var(--bad)}
    dl{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;margin:0 0 1rem!important}dl div{background:var(--bg);border-radius:8px;padding:.6rem .9rem}dt{margin:0!important;font-weight:400!important;font-size:.93rem;color:var(--ink-2)}dd{margin:0!important;font-size:1.12rem}@media(max-width:680px){text{font-size:21px}dd{font-size:1rem}}@media(prefers-reduced-motion:reduce){.pk{transition:none}}@media(max-width:420px){dl{grid-template-columns:1fr}}`,
})
export class TripLab {
  protected readonly S = S;
  protected readonly ME = ME;
  protected readonly Y = Y;
  protected readonly pc = ICONS.pc;
  protected readonly srv = ICONS.server;
  protected readonly cloud = ICONS.cloud;
  protected readonly k = signal(0);
  protected readonly from = signal(true);
  protected readonly at = signal(0);
  protected readonly lost = computed(() => !this.from() && this.at() > 2);
  protected pick(i: number) { this.k.set(i); this.at.set(0); }
  protected readonly pos = computed(() => { const y = Y[this.k()], p = [[48, 125], [250, 100], [455, y], [this.from() ? 250 : 455, this.from() ? 100 : y], this.from() ? [48, 125] : [455, y]][this.at()]; return `translate(${p[0]}px,${p[1]}px)`; });
  protected readonly msg = computed<[string, string]>(() => {
    const s = S[this.k()], f = this.from();
    return ([
      ['Sale el paquete.', f ? `Tu PC escribe dos direcciones: la suya y la de ${s.n}.` : `Tu PC solo escribe la dirección de ${s.n}.`],
      ['Atraviesa Internet.', 'Cada router lee únicamente la dirección de destino y elige el siguiente tramo.'],
      ['Llega al servidor.', `${s.n} reconoce su dirección, ${s.ip}, y prepara la respuesta.`],
      f ? ['Vuelve la respuesta.', 'Las direcciones se intercambiaron: lo que era origen ahora es destino.'] : ['No hay a quién responder.', 'El pedido llegó, pero el servidor no sabe quién lo hizo. La respuesta no puede salir.'],
      f ? ['Respuesta entregada.', 'Con las dos direcciones, el viaje de ida y vuelta se completa.'] : ['Tu PC sigue esperando.', 'Para ti, la página no carga. Por eso todo paquete lleva también su origen.'],
    ] as [string, string][])[this.at()];
  });
}
