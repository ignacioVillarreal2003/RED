import { Component, computed, signal } from '@angular/core';

const T = 20, ACT = [[1, 1, 0, 0, 0, 1, 0, 0, 1, 0], [0, 0, 1, 1, 0, 0, 0, 1, 0, 0], [1, 0, 0, 0, 1, 0, 1, 0, 0, 0], [0, 1, 0, 0, 0, 0, 1, 1, 0, 1], [0, 0, 0, 1, 1, 0, 0, 0, 1, 0], [1, 0, 1, 0, 0, 1, 0, 0, 0, 1]];
/** El mismo enlace repartido con líneas reservadas o con paquetes. */
@Component({
  selector: 'lab-packet',
  template: `<div class="lab"><div class="row" role="group" aria-label="Forma de compartir"><button class="btn" type="button" [attr.aria-pressed]="!pk()" (click)="pk.set(false)">Líneas reservadas</button><button class="btn" type="button" [attr.aria-pressed]="pk()" (click)="pk.set(true)">Paquetes</button></div>
    <div class="g" role="img" [attr.aria-label]="'Ocupación del enlace: ' + r().use + ' por ciento'">@for (c of r().cells; track $index) { <i [style.background]="c < 0 ? null : C[c]">{{ c < 0 ? '' : L[c] }}</i> }</div>
    <p class="ax"><span>Cada columna es un instante; cada fila, un carril del enlace</span></p>
    <label class="field"><span>Personas que quieren usar el enlace <output>{{ n() }}</output></span><input type="range" min="1" max="6" [value]="n()" (input)="n.set(+$any($event.target).value)"></label>
    <p class="say" aria-live="polite"><strong>Se aprovecha el {{ r().use }} % del enlace.</strong> {{ msg() }}</p></div>`,
  styles: `.g{display:grid;grid-template-columns:repeat(20,minmax(0,1fr));gap:3px;margin:1.1rem 0 .4rem}i{min-width:0;aspect-ratio:1;border:1px solid var(--line);background:var(--bg);border-radius:4px;display:grid;place-items:center;font:700 .85rem var(--mono);color:var(--bg)}.ax{font-size:.9rem;color:var(--ink-2);margin-bottom:1rem!important}@media(max-width:680px){.g{gap:2px}i{font-size:.62rem;border-radius:2px}}`,
})
export class PacketLab {
  protected readonly C = ['var(--p1)', 'var(--p2)', 'var(--p3)', 'var(--p4)', 'var(--ink-2)', 'var(--bad)'];
  protected readonly L = 'ABCDEF';
  protected readonly pk = signal(false);
  protected readonly n = signal(4);
  protected readonly r = computed(() => {
    const cells: number[] = Array(3 * T).fill(-1), n = this.n();
    let wait = 0;
    if (!this.pk()) for (let u = 0; u < Math.min(3, n); u++) for (let t = 0; t < T; t++) { if (ACT[u][t % 10]) cells[u * T + t] = u; }
    else {
      const q: number[] = [];
      for (let t = 0; t < T; t++) {
        for (let u = 0; u < n; u++) if (ACT[u][t % 10]) q.push(u);
        q.splice(0, 3).forEach((u, k) => (cells[k * T + t] = u));
        wait = Math.max(wait, q.length);
      }
    }
    return { cells, wait, use: Math.round((100 * cells.filter(c => c >= 0).length) / cells.length) };
  });
  protected readonly msg = computed(() => {
    const n = this.n();
    if (!this.pk()) return n > 3 ? `Hay tres líneas y ${n} personas: ${n - 3 === 1 ? 'una se queda' : `${n - 3} se quedan`} afuera, aunque la mayoría de los casilleros esté vacía. Son silencios que nadie más puede usar.` : 'Cada persona tiene su línea, y los silencios quedan sin usar.';
    return this.r().wait ? `Entran las ${n} personas. En los momentos de mayor demanda, hasta ${this.r().wait === 1 ? 'un paquete espera' : `${this.r().wait} paquetes esperan`} su turno.` : `Los paquetes de ${n === 1 ? 'una persona ocupan' : `${n} personas ocupan`} cualquier carril libre. Nadie queda afuera ni espera.`;
  });
}
