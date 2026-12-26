import { Component, computed, signal } from '@angular/core';
import { ICONS } from '../ui/icons';

const N = [{ id: 'pc1', i: 'pc', t: 'PC1', x: 80, y: 80 }, { id: 'imp', i: 'printer', t: 'Impresora', x: 80, y: 220 }, { id: 's', i: 'switch', t: 'S2', x: 235, y: 150 }, { id: 'r', i: 'router', t: 'R1', x: 390, y: 150 }, { id: 'srv', i: 'server', t: 'Servidor', x: 560, y: 150 }] as const;
const IMP = 'M80 80 L235 150 L80 220', R = 'M80 80 L235 150 L390 150', ALL = R + ' L560 150';
const D = [{ n: 'Impresora', a: 'fe80::30' }, { n: 'R1', a: 'fe80::1' }, { n: 'Servidor', a: '2001:db8:50:100::5' }, { n: 'Servidor', a: 'fe80::5' }];
/** Origen elegido, recorrido, si llega y por qué. */
export function reach(d: number, gua: boolean): { src: string; path: string; ok: boolean; x: string } {
  const ll = 'fe80::21', g = '2001:db8:50:11::21';
  if (d === 0) return { src: ll, path: IMP, ok: true, x: 'Mismo enlace: la trama va directamente a la impresora. No hizo falta una dirección global ni un router.' };
  if (d === 1) return { src: ll, path: R, ok: true, x: 'R1 también es un vecino. Por eso su dirección fe80 sirve como puerta de enlace.' };
  if (d === 3) return { src: ll, path: IMP, ok: false, x: 'PC1 busca a fe80::5 en su propio cable, y ahí no hay nadie con esa dirección. El servidor la tiene, pero en otro enlace. R1 ni se entera.' };
  return gua ? { src: g, path: ALL, ok: true, x: 'El destino es global, así que PC1 usa su dirección global como origen. R1 reenvía el paquete y el servidor sabe a quién contestarle.' }
    : { src: ll, path: R, ok: false, x: 'PC1 solo tiene su dirección fe80 y la usa como origen. El paquete llega a R1, y R1 lo descarta: no deja salir del enlace a un origen fe80.' };
}
/** Hasta dónde llega un paquete con direcciones de enlace local. */
@Component({
  selector: 'lab-link-reach',
  template: `<div class="lab"><p class="h">PC1 hace ping a</p><div class="row" role="group" aria-label="Destino">@for (d of D; track d.a; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="k() === i" (click)="k.set(i)">{{ d.n }} <span class="num">{{ d.a }}</span></button> }</div>
    <label class="check"><input type="checkbox" [checked]="g()" (change)="g.set(!g())">PC1 tiene, además, una dirección global</label>
    <svg viewBox="0 0 640 290" role="img" [attr.aria-label]="'De PC1 a ' + D[k()].a + '. ' + (r().ok ? 'Llega.' : 'No llega.')">
      <rect x="4" y="22" width="428" height="258" rx="14" /><line x1="80" y1="80" x2="235" y2="150" /><line x1="80" y1="220" x2="235" y2="150" /><line x1="235" y1="150" x2="390" y2="150" /><line x1="390" y1="150" x2="560" y2="150" />
      <path class="way" [class.no]="!r().ok" [attr.d]="r().path" />
      @for (n of N; track n.id) { <g [attr.transform]="'translate(' + n.x + ' ' + n.y + ')'"><circle r="30" /><path transform="translate(-20 -20)" [attr.d]="I[n.i]" /><text y="50" text-anchor="middle">{{ n.t }}</text></g> }
      <text class="z" x="418" y="48" text-anchor="end">Un enlace</text></svg>
    <dl class="num"><div><dt>Origen</dt><dd>{{ r().src }}</dd></div><div><dt>Destino</dt><dd>{{ D[k()].a }}</dd></div></dl>
    <p class="say" aria-live="polite"><strong [class]="r().ok ? 'ok' : 'bad'">{{ r().ok ? 'Llega.' : 'No llega.' }}</strong> {{ r().x }}</p></div>`,
  styles: `.h{font-weight:600;margin:0 0 .5rem!important}.check{margin-top:.7rem}svg{display:block;width:100%;height:auto;margin:.8rem 0}rect{fill:none;stroke:var(--p2);stroke-width:2;stroke-dasharray:7 7}line{stroke:var(--ink-2);stroke-width:2.5}.way{fill:none;stroke:var(--acc);stroke-width:7;stroke-linecap:round;stroke-linejoin:round;opacity:.8}.way.no{stroke:var(--bad);stroke-dasharray:2 14}circle{fill:var(--bg);stroke:var(--line);stroke-width:2}g path{fill:none;stroke:var(--ink);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}svg text{font-size:16px;font-weight:600}svg .z{fill:var(--p2)}dl{display:flex;flex-wrap:wrap;gap:.5rem 2rem;margin:0}dt{margin:0;font-family:var(--sans);font-weight:400;font-size:.93rem;color:var(--ink-2)}dd{margin:0;overflow-wrap:anywhere}.say .ok{color:var(--ok)}.say .bad{color:var(--bad)}@media(max-width:680px){svg text{font-size:25px}}`,
})
export class LinkReachLab {
  protected readonly I = ICONS; protected readonly N = N; protected readonly D = D;
  protected readonly k = signal(0); protected readonly g = signal(true);
  protected readonly r = computed(() => reach(this.k(), this.g()));
}
