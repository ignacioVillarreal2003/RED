import { Component, computed, signal } from '@angular/core';

/** Lo que cuesta cambiar de sentido, en unidades de una trama. */
const TURN = .25;
/** Horario de `a` tramas de ida y `b` de vuelta. En semidúplex se alternan. */
export function plan(a: number, b: number, full: boolean): { d: 0 | 1; x: number }[] {
  if (full) return [...Array(a)].map((_, i) => ({ d: 0 as 0 | 1, x: i })).concat([...Array(b)].map((_, i) => ({ d: 1 as 0 | 1, x: i })));
  const o: { d: 0 | 1; x: number }[] = []; let x = 0, i = 0, j = 0, last = -1;
  while (i < a || j < b) { const d: 0 | 1 = j >= b || (i < a && i <= j) ? 0 : 1; if (last >= 0 && last !== d) x += TURN; o.push({ d, x }); x++; last = d; if (d) j++; else i++; }
  return o;
}
const nf = (n: number) => n.toLocaleString('es', { maximumFractionDigits: 2 }).replace(',', '.');
/** El mismo intercambio en semidúplex y en dúplex completo. */
@Component({
  selector: 'lab-two-way',
  template: `<div class="lab">@for (m of rows(); track m.n) { <h4>{{ m.n }} <span class="num">{{ nf(m.end) }} ms</span></h4>
      <svg viewBox="0 0 640 84" role="img" [attr.aria-label]="m.n + ': termina en ' + nf(m.end) + ' milisegundos'"><rect class="tr" x="0" y="4" width="640" height="34" rx="6" /><rect class="tr" x="0" y="46" width="640" height="34" rx="6" />@for (f of m.f; track $index) { <rect [class]="'d' + f.d" [attr.x]="f.x * U + 1.5" [attr.y]="f.d ? 48 : 6" [attr.width]="U - 3" height="30" rx="4" /> }</svg> }
    <p class="k"><i></i>De la PC al switch <i class="b"></i>Del switch a la PC</p>
    <div class="two"><label class="field"><span>Tramas de ida <output>{{ a() }}</output></span><input type="range" min="0" max="8" [value]="a()" (input)="a.set(+$any($event.target).value)"></label><label class="field"><span>Tramas de vuelta <output>{{ b() }}</output></span><input type="range" min="0" max="8" [value]="b()" (input)="b.set(+$any($event.target).value)"></label></div>
    <p class="say" aria-live="polite">{{ msg() }}</p></div>`,
  styles: `h4{margin:0 0 .4rem!important;display:flex;justify-content:space-between;font-size:1rem}svg{display:block;width:100%;height:auto;margin-bottom:1.1rem}.tr{fill:var(--bg)}.d0,.k i{fill:var(--p1);background:var(--p1)}.d1,.k .b{fill:var(--p2);background:var(--p2)}.k{font-size:.93rem;color:var(--ink-2)}.k i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:.4rem}.k .b{margin-left:1.2rem}`,
})
export class TwoWayLab {
  protected readonly nf = nf;
  protected readonly U = 640 / 20;
  protected readonly a = signal(5);
  protected readonly b = signal(4);
  protected readonly rows = computed(() => [false, true].map(full => { const f = plan(this.a(), this.b(), full); return { n: full ? 'Dúplex completo' : 'Semidúplex', f, end: f.length ? Math.max(...f.map(x => x.x)) + 1 : 0 }; }));
  protected readonly msg = computed(() => {
    const [h, f] = this.rows().map(r => r.end);
    if (!f) return 'Nadie tiene nada que enviar.';
    if (!this.a() || !this.b()) return 'Con tráfico en un solo sentido, los dos modos tardan lo mismo. El dúplex completo solo ayuda cuando hay algo que enviar de vuelta. Y casi siempre lo hay: hasta una descarga necesita acuses de recibo.';
    return `El dúplex completo termina ${nf(h / f)} veces más rápido. En semidúplex, cada cambio de sentido suma además una pausa, porque hay que dejar de hablar antes de escuchar.`;
  });
}
