import { Component, computed, signal } from '@angular/core';
import { ICONS } from '../ui/icons';

const N = [{ id: 'pc1', i: 'pc', t: 'PC1', x: 80, y: 80 }, { id: 'pc2', i: 'pc', t: 'PC2', x: 80, y: 220 }, { id: 's', i: 'switch', t: 'S2', x: 235, y: 150 }, { id: 'r', i: 'router', t: 'R1', x: 385, y: 150 }, { id: 'web', i: 'server', t: 'WEB', x: 565, y: 150 }] as const;
const D = [
  { ip: '127.0.0.1', n: 'A sí mismo', p: '', brk: [] as number[], ok: 'El paquete baja por el software de red y vuelve a subir. No llega ni a la tarjeta.' },
  { ip: '10.50.11.30', n: 'Host local', p: 'M80 80 L235 150 L80 220', brk: [1], ok: 'Misma red: la trama va directamente a PC2. El switch la pasa y R1 no interviene.' },
  { ip: '198.51.100.10', n: 'Host remoto', p: 'M80 80 L235 150 L565 150', brk: [1, 2, 3], ok: 'Otra red: PC1 le entrega el paquete a R1, y desde ahí sigue de router en router.' },
];
const F = ['Todo funciona', 'Cable de PC1 suelto', 'R1 apagado', 'Internet caído'];
/** Los tres destinos posibles de un paquete y lo que depende de cada uno. */
@Component({
  selector: 'lab-three-ways',
  template: `<div class="lab"><p class="h">Destino</p><div class="row" role="group" aria-label="Destino">@for (d of D; track d.ip; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="k() === i" (click)="k.set(i)">{{ d.n }}</button> }</div>
    <p class="h">Estado de la red</p><div class="row" role="group" aria-label="Estado de la red">@for (x of F; track x; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="f() === i" (click)="f.set(i)">{{ x }}</button> }</div>
    <svg viewBox="0 0 640 290" role="img" [attr.aria-label]="D[k()].n + '. ' + (ok(k()) ? 'Llega.' : 'No llega.')">
      <line x1="80" y1="80" x2="235" y2="150" [class.cut]="f() === 1" /><line x1="80" y1="220" x2="235" y2="150" /><line x1="235" y1="150" x2="385" y2="150" /><line x1="385" y1="150" x2="565" y2="150" [class.cut]="f() === 3" />
      @if (k() === 0) { <path class="way" d="M52 58 C20 10 140 10 108 58" /> } @else { <path class="way" [class.no]="!ok(k())" [attr.d]="D[k()].p" /> }
      @for (n of N; track n.id) { <g [attr.transform]="'translate(' + n.x + ' ' + n.y + ')'" [class.off]="n.id === 'r' && f() === 2"><circle r="30" /><path transform="translate(-20 -20)" [attr.d]="I[n.i]" /><text y="50" text-anchor="middle">{{ n.t }}</text></g> }</svg>
    <ul>@for (d of D; track d.ip; let i = $index) { <li [class.cur]="k() === i"><span class="num">ping {{ d.ip }}</span><b [class]="ok(i) ? 'ok' : 'bad'">{{ ok(i) ? 'Responde' : 'No responde' }}</b></li> }</ul>
    <p class="say" aria-live="polite">{{ ok(k()) ? D[k()].ok : why() }}</p></div>`,
  styles: `.h{font-weight:600;margin:0 0 .5rem!important}.row+.h{margin-top:1rem!important}svg{display:block;width:100%;height:auto;margin:1rem 0}line{stroke:var(--ink-2);stroke-width:2.5}line.cut{stroke:var(--bad);stroke-dasharray:4 9}.way{fill:none;stroke:var(--acc);stroke-width:7;stroke-linecap:round;stroke-linejoin:round;opacity:.8}.way.no{stroke:var(--bad);stroke-dasharray:2 14}circle{fill:var(--bg);stroke:var(--line);stroke-width:2}g path{fill:none;stroke:var(--ink);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}g.off{opacity:.35}svg text{font-size:16px;font-weight:600}ul{list-style:none;padding:0!important;margin:0!important;display:grid;gap:.4rem}li{margin:0!important;padding:.5rem .8rem!important;display:flex;justify-content:space-between;gap:1rem;border:2px solid var(--line);border-radius:10px;background:var(--bg)}li.cur{border-color:var(--acc)}@media(max-width:680px){svg text{font-size:27px}}`,
})
export class ThreeWaysLab {
  protected readonly I = ICONS; protected readonly N = N; protected readonly D = D; protected readonly F = F;
  protected readonly k = signal(0);
  protected readonly f = signal(0);
  protected ok(i: number) { return !D[i].brk.includes(this.f()); }
  protected readonly why = computed(() => ['', 'Sin cable, PC1 no puede entregar ninguna trama. Solo queda en pie lo que ocurre dentro del equipo.', 'La red local sigue viva, porque el switch no necesita a R1. Lo que se perdió es la salida.', 'PC1 y R1 hicieron su parte. El problema está más allá de tu red, y desde PC1 se ve igual que un router apagado. Para distinguirlos, haz ping a R1.'][this.f()]);
}
