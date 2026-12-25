import { Component, computed, signal } from '@angular/core';

/** Panel trasero de un router: a qué puerto va cada cable. */
@Component({
  selector: 'lab-ports',
  template: `<div class="lab"><div class="row" role="group" aria-label="Cable a conectar">Cable que tienes en la mano: @for (c of ['Módem', 'Computadora']; track c) { <button class="btn" type="button" [attr.aria-pressed]="cable() === c" (click)="cable.set(c)">{{ c }}</button> }</div>
    <svg viewBox="0 0 640 250" role="group" aria-label="Parte trasera del router"><path class="an" d="M70 90V14M570 90V14" /><rect class="bx" x="30" y="88" width="580" height="140" rx="16" />
      @for (p of [1, 2, 3, 4, 5]; track p) { <g role="button" tabindex="0" [class.wan]="p === 5" [attr.aria-label]="(p === 5 ? 'Puerto de Internet' : 'Puerto LAN ' + p) + (at(p) ? ', ocupado por ' + at(p) : ', libre')" [attr.transform]="'translate(' + x(p) + ' 122)'" (click)="plug(p)" (keydown.enter)="plug(p)" (keydown.space)="plug(p); $event.preventDefault()">
        <rect class="pt" width="72" height="56" rx="6" /><path class="hole" d="M14 14h44v28H46v6H26v-6H14z" />@if (at(p)) { <rect class="pl" x="16" y="10" width="40" height="36" rx="4" /> }
        <text x="36" y="78" text-anchor="middle">{{ p === 5 ? 'Internet' : 'LAN ' + p }}</text><text class="wh" x="36" y="-10" text-anchor="middle">{{ at(p) }}</text></g> }</svg>
    <p class="say" aria-live="polite" [class.ok]="done()">{{ msg() }}</p></div>`,
  styles: `svg{width:100%;height:auto;margin:1rem 0 .4rem}.bx{fill:var(--ink)}.an{stroke:var(--ink);stroke-width:14;stroke-linecap:round}.pt{fill:#8c9fae;stroke:#8c9fae;stroke-width:3}.wan .pt{fill:#ffd24a;stroke:#ffd24a}.hole{fill:#14202b}.pl{fill:var(--acc);stroke:var(--bg);stroke-width:2}g[role]{cursor:pointer;outline:none}g[role]:hover .pt,g:focus-visible .pt{stroke:var(--acc);stroke-width:5}svg text{fill:var(--bg)!important;font-size:15px;font-weight:600}svg .wh{font-size:13px}@media(max-width:680px){svg text{font-size:23px}svg .wh{font-size:19px}}`,
})
export class PortsLab {
  protected readonly cable = signal('Módem');
  protected readonly map = signal<Record<string, number>>({});
  protected readonly x = (p: number) => (p === 5 ? 500 : 62 + (p - 1) * 98);
  protected readonly at = (p: number) => Object.keys(this.map()).find(k => this.map()[k] === p) ?? '';
  protected plug(p: number) { const o = this.at(p); this.map.update(m => { const n = { ...m }; if (o) delete n[o]; if (o !== this.cable()) n[this.cable()] = p; return n; }); }
  protected readonly done = computed(() => this.map()['Módem'] === 5 && this.map()['Computadora'] < 5);
  protected readonly msg = computed(() => {
    const m = this.map()['Módem'], c = this.map()['Computadora'];
    if (this.done()) return 'Bien conectado. El módem está del lado de Internet y la computadora, en la red local. Cualquiera de los cuatro puertos LAN habría servido.';
    if (c === 5) return 'La computadora quedó en el puerto de Internet: está fuera de la red local y no recibirá dirección del router. Es el error más habitual.';
    if (m && m < 5) return 'El módem quedó en un puerto LAN. El router no sabe que ahí está la salida a Internet, así que no reenvía el tráfico hacia afuera.';
    return m ? 'El módem está en su lugar. Ahora elige el cable de la computadora y conéctalo.' : 'Elige un cable y luego selecciona un puerto del router.';
  });
}
