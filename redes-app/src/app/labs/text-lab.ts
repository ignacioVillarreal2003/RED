import { Component, computed, signal } from '@angular/core';

/** Traductor de texto a bits. */
@Component({
  selector: 'lab-text',
  template: `<div class="lab">
    <label class="field"><span>Escribe hasta ocho caracteres</span><input type="text" maxlength="8" [value]="t()" (input)="t.set($any($event.target).value)"></label>
    <div class="o">@for (c of chars(); track $index) { <div><b>{{ c.c === ' ' ? 'espacio' : c.c }}</b><span class="num">{{ c.bits }}</span></div> }</div>
    <p class="say" aria-live="polite"><strong>{{ bytes() }} {{ bytes() === 1 ? 'byte' : 'bytes' }}, {{ bytes() * 8 }} bits.</strong> {{ multi() ? 'Los caracteres con más de un byte no existen en ASCII. Aquí se muestran en UTF-8, el código que usa casi toda la Web.' : 'Todos estos caracteres existen en ASCII, así que cada uno ocupa un byte.' }}</p></div>`,
  styles: `.o{display:grid;gap:.35rem;margin:1.1rem 0}.o div{display:grid;grid-template-columns:5rem 1fr;align-items:baseline}.o b{font-size:1.2rem}.o .num{letter-spacing:.06em;overflow-wrap:anywhere}`,
})
export class TextLab {
  protected readonly t = signal('Señal');
  protected readonly chars = computed(() => [...this.t()].map(c => { const b = [...new TextEncoder().encode(c)]; return { c, n: b.length, bits: b.map(x => x.toString(2).padStart(8, '0')).join(' ') }; }));
  protected readonly bytes = computed(() => this.chars().reduce((a, c) => a + c.n, 0));
  protected readonly multi = computed(() => this.chars().some(c => c.n > 1));
}
