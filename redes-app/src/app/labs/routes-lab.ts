import { Component, computed, signal } from '@angular/core';

/** Cuántas líneas necesita un router con direcciones jerárquicas y sin ellas. */
@Component({
  selector: 'lab-routes',
  template: `<div class="lab"><div class="two"><label class="field"><span>Redes <output>{{ n() }}</output></span><input type="range" min="1" max="100" [value]="n()" (input)="n.set(+$any($event.target).value)"></label><label class="field"><span>Hosts en cada red <output>{{ h() }}</output></span><input type="range" min="1" max="254" [value]="h()" (input)="h.set(+$any($event.target).value)"></label></div>
    <div class="c"><section><h4>Si guarda redes</h4><p class="q num">{{ n() }}</p><ol class="num">@for (i of few(n()); track i) { <li>192.168.{{ i }}.0</li> }</ol><p class="m">{{ more(n()) }}</p></section>
      <section><h4>Si guardara cada host</h4><p class="q num bad">{{ all() }}</p><ol class="num">@for (i of few(h()); track i) { <li>192.168.1.{{ i }}</li> }</ol><p class="m">{{ more(n() * h()) }}</p></section></div>
    <p class="say" aria-live="polite">{{ h() === 1 ? 'Con un solo host por red, no hay diferencia.' : 'La lista por redes es ' + h() + ' veces más corta. Agregar un equipo a una red no obliga a cambiarla.' }}</p></div>`,
  styles: `.c{display:grid;grid-template-columns:1fr 1fr;gap:.8rem;margin:1.1rem 0}section{background:var(--bg);border-radius:12px;padding:1rem}h4{margin:0!important;font-size:1rem}.q{font-size:2rem;font-weight:650;line-height:1.3;color:var(--acc)}.q.bad{color:var(--bad)}ol{list-style:none;padding:0!important;margin:.4rem 0!important;min-height:8.6rem}li{margin:0!important;line-height:1.7;font-size:.95rem;border-bottom:1px solid var(--line)}.m{color:var(--ink-2);font-size:.93rem;min-height:1.6em}@media(max-width:420px){section{padding:.75rem}li{font-size:.86rem}}@media(max-width:420px){.c{grid-template-columns:repeat(2,minmax(0,1fr));gap:.5rem}section{padding:.6rem}li{font-size:.78rem;padding-left:0!important}}`,
})
export class RoutesLab {
  protected readonly n = signal(3);
  protected readonly h = signal(50);
  protected readonly all = computed(() => { const v = String(this.n() * this.h()); return v.length > 4 ? v.replace(/\B(?=(\d{3})+$)/g, ' ') : v; });
  protected few(n: number) { return Array.from({ length: Math.min(5, n) }, (_, i) => i + 1); }
  protected more(n: number) { return n > 5 ? `y ${n - 5} más` : ''; }
}
