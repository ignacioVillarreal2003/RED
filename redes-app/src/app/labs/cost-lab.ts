import { Component, computed, signal } from '@angular/core';

/** Cuánto envía el origen para llegar a varios equipos. */
@Component({
  selector: 'lab-cost',
  template: `<div class="lab"><div class="two"><label class="field"><span>Equipos en la red <output>{{ t() }}</output></span><input type="range" min="10" max="200" step="10" [value]="t()" (input)="total(+$any($event.target).value)"></label><label class="field"><span>Quieren ver el video <output>{{ n() }}</output></span><input type="range" min="1" [max]="t()" [value]="n()" (input)="n.set(+$any($event.target).value)"></label></div>
    <div class="tw"><table><thead><tr><th></th><th>Copias que envía el origen</th><th>Tráfico de salida</th><th>Molesta a</th></tr></thead><tbody>@for (r of rows(); track r[0]) { <tr><th>{{ r[0] }}</th><td class="num">{{ r[1] }}</td><td class="num">{{ r[2] }} Mbps</td><td>{{ r[3] || 'Nadie' }}</td></tr> }</tbody></table></div>
    <p class="say" aria-live="polite">{{ n() * 5 > 1000 ? 'Con unidifusión, el origen necesitaría más de 1 Gbps. No le alcanzaría un puerto Gigabit.' : n() === 1 ? 'Para un solo equipo, la unidifusión es perfecta.' : 'Con multidifusión, el origen envía siempre lo mismo, sin importar cuántos miren.' }}</p></div>`,
  styles: `.tw{margin:1.1rem 0}`,
})
export class CostLab {
  protected readonly t = signal(100);
  protected readonly n = signal(40);
  protected total(v: number) { this.t.set(v); this.n.update(n => Math.min(n, v)); }
  protected readonly rows = computed<[string, number, number, string][]>(() => { const n = this.n(), x = this.t() - n; return [['Unidifusión', n, n * 5, ''], ['Difusión', 1, 5, x ? x + (x === 1 ? ' equipo' : ' equipos') : ''], ['Multidifusión', 1, 5, '']]; });
}
