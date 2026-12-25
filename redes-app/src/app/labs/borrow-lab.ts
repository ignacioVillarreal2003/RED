import { Component, computed, signal } from '@angular/core';

/** Bits de host que pasan a ser de subred. */
@Component({
  selector: 'lab-borrow',
  template: `<div class="lab"><label class="field"><span>Bits que tomas prestados <output>{{ b() }}</output></span><input type="range" min="0" max="6" [value]="b()" (input)="b.set(+$any($event.target).value)"></label>
    <div class="o num" aria-hidden="true"><span class="f">192</span><span class="f">168</span><span class="f">1</span><div>@for (i of [0, 1, 2, 3, 4, 5, 6, 7]; track i) { <i [class.s]="i < b()">{{ i < b() ? 'S' : 'H' }}</i> }</div></div>
    <dl><div><dt>Prefijo</dt><dd class="num">/{{ 24 + b() }}</dd></div><div><dt>Subredes</dt><dd class="num">{{ n() }}</dd></div><div><dt>Equipos en cada una</dt><dd class="num">{{ 256 / n() - 2 }}</dd></div><div><dt>Equipos en total</dt><dd class="num">{{ n() * (256 / n() - 2) }}</dd></div></dl>
    <div class="bar" aria-hidden="true">@for (s of nets(); track s) { <span></span> }</div>
    <div class="tw"><table><thead><tr><th>Subred</th><th>Equipos</th><th>Difusión</th></tr></thead><tbody class="num">@for (s of nets().slice(0, 4); track s) { <tr><td>192.168.1.{{ s }}/{{ 24 + b() }}</td><td>.{{ s + 1 }} a .{{ s + 256 / n() - 2 }}</td><td>.{{ s + 256 / n() - 1 }}</td></tr> }</tbody></table></div>
    <p class="say" aria-live="polite">{{ n() > 4 ? 'Se muestran las primeras 4 de ' + n() + '. ' : '' }}{{ b() ? 'Cada bit prestado duplica las subredes y deja a cada una con la mitad de las direcciones.' : 'Todavía es una sola red. Toma un bit prestado para partirla en dos.' }}</p></div>`,
  styles: `.o{display:grid;grid-template-columns:repeat(3,minmax(0,1fr)) minmax(0,3.4fr);gap:6px;margin:1rem 0}.o .f{background:color-mix(in oklab,var(--p1) 32%,var(--bg));border-radius:6px;display:grid;place-items:center;min-height:42px;font-size:1.1rem}.o div{display:grid;grid-template-columns:repeat(8,1fr);border-radius:6px;overflow:hidden}.o i{font-style:normal;display:grid;place-items:center;background:color-mix(in oklab,var(--p2) 28%,var(--bg))}.o .s{background:var(--p3);color:var(--bg);font-weight:700}dl{display:flex;flex-wrap:wrap;gap:.5rem 2rem;margin:0 0 1rem!important}dt{margin:0!important;font-weight:400!important;font-size:.93rem;color:var(--ink-2)}dd{margin:0!important;font-size:1.25rem}.bar{display:flex;gap:2px;height:26px;margin-bottom:.8rem}.bar span{flex:1;background:var(--p3);border-radius:3px}.tw{margin:0 0 .8rem;min-height:14.5rem}@media(max-width:680px){td,th{padding-left:0!important;font-size:.88rem}}`,
})
export class BorrowLab {
  protected readonly b = signal(1);
  protected readonly n = computed(() => 2 ** this.b());
  protected readonly nets = computed(() => Array.from({ length: this.n() }, (_, i) => (i * 256) / this.n()));
}
