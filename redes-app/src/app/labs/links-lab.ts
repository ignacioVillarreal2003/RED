import { Component, computed, signal } from '@angular/core';

/** Compara el cableado directo entre todos los equipos con el uso de un switch. */
@Component({
  selector: 'lab-links',
  template: `<div class="lab two">
    <svg viewBox="0 0 320 300" role="img" [attr.aria-label]="n() + ' equipos y ' + count() + ' cables'">
      @for (l of lines(); track $index) { <line [attr.x1]="l[0]" [attr.y1]="l[1]" [attr.x2]="l[2]" [attr.y2]="l[3]" /> }
      @if (sw()) { <rect class="sw" x="128" y="134" width="64" height="32" rx="6" /><text x="160" y="155" text-anchor="middle">switch</text> }
      @for (p of pts(); track $index) { <circle [attr.cx]="p[0]" [attr.cy]="p[1]" r="13" /> }
    </svg>
    <div class="c">
      <div class="row" role="group" aria-label="Forma de conexión"><button class="btn" type="button" [attr.aria-pressed]="!sw()" (click)="sw.set(false)">Todos con todos</button><button class="btn" type="button" [attr.aria-pressed]="sw()" (click)="sw.set(true)">Con un switch</button></div>
      <label class="field"><span>Equipos <output>{{ n() }}</output></span><input type="range" min="2" max="14" [value]="n()" (input)="n.set(+$any($event.target).value)"></label>
      <p class="r"><span class="num">{{ count() }}</span> {{ count() === 1 ? 'cable' : 'cables' }} en total, <span class="num">{{ sw() ? 1 : n() - 1 }}</span> por equipo</p>
      <p>{{ sw() ? 'Cada equipo necesita un solo cable. Agregar otro equipo cuesta un cable más, sin importar cuántos haya.' : 'Cada equipo nuevo necesita un cable hacia todos los anteriores. Con 100 equipos harían falta 4950 cables.' }}</p>
    </div></div>`,
  styles: `line{stroke:var(--acc);stroke-width:1.6;opacity:.75}circle{fill:var(--bg);stroke:var(--ink);stroke-width:2}.sw{fill:var(--ink)}svg text{fill:var(--bg)!important;font-size:13px;font-weight:600}.c{display:grid;gap:1.1rem;align-content:center}.r{font-size:1.15rem}.r .num{font-size:1.9rem;color:var(--acc)}svg{width:100%}`,
})
export class LinksLab {
  protected readonly n = signal(5);
  protected readonly sw = signal(false);
  protected readonly count = computed(() => (this.sw() ? this.n() : (this.n() * (this.n() - 1)) / 2));
  protected readonly pts = computed(() => Array.from({ length: this.n() }, (_, i) => { const a = (i / this.n()) * 2 * Math.PI - Math.PI / 2; return [160 + 125 * Math.cos(a), 150 + 125 * Math.sin(a)]; }));
  protected readonly lines = computed(() => { const p = this.pts(); return this.sw() ? p.map(q => [...q, 160, 150]) : p.flatMap((a, i) => p.slice(i + 1).map(b => [...a, ...b])); });
}
