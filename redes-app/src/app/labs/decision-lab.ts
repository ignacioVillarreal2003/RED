import { Component, computed, signal } from '@angular/core';

/** Criterio con el que un teléfono elige su red. */
@Component({
  selector: 'lab-decision',
  template: `<div class="lab two"><div class="c">@for (c of C; track c; let i = $index) { <label class="check"><input type="checkbox" [checked]="v()[i]" (change)="flip(i)">{{ c }}</label> }</div>
    <div><ol>@for (s of path(); track s.q) { <li><span>{{ s.q }}</span><b>{{ s.a }}</b></li> }</ol><p class="res" aria-live="polite">{{ res() }}</p></div></div>`,
  styles: `.c{display:grid;gap:.4rem;align-content:start}ol{list-style:none;margin:0;padding:0}li{display:flex;justify-content:space-between;gap:1rem;padding:.55rem 0;border-bottom:1px solid var(--line)}.res{font-weight:650;color:var(--acc);font-size:1.12rem;line-height:1.4;padding-top:1rem}`,
})
export class DecisionLab {
  protected readonly C = ['Wi-Fi activado', 'Hay una red conocida al alcance', 'La red entrega una dirección IP', 'Hay redes nuevas al alcance', 'Datos móviles activados y con cobertura'];
  protected readonly v = signal([true, true, true, true, true]);
  protected flip(i: number) { this.v.update(a => a.map((x, k) => (k === i ? !x : x))); }
  private readonly run = computed(() => {
    const [w, k, ip, nu, m] = this.v(), p: { q: string; a: string }[] = [], ask = (q: string, b: boolean) => { p.push({ q, a: b ? 'Sí' : 'No' }); return b; };
    if (ask('¿Wi-Fi activado?', w)) {
      if (ask('¿Red conocida al alcance?', k)) { if (ask('¿Recibe dirección IP?', ip)) return { p, r: 'Se conecta solo a la red Wi-Fi conocida.' }; }
      else if (ask('¿Redes nuevas al alcance?', nu)) p[p.length - 1].a = 'Sí, y las ofrece en una lista';
    }
    return ask('¿Datos móviles disponibles?', m) ? { p, r: 'Navega con los datos móviles' + (w && !k && nu ? ' mientras no elijas una red de la lista.' : '.') } : { p, r: 'Se queda sin conexión a Internet.' };
  });
  protected readonly path = computed(() => this.run().p);
  protected readonly res = computed(() => this.run().r);
}
