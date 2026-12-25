import { Component, computed, signal } from '@angular/core';

interface Item { n: string; a: number; b: number; t: string }
/** Espectro electromagnético en escala logarítmica. */
@Component({
  selector: 'lab-spectrum',
  template: `<div class="lab"><svg viewBox="0 0 640 118" role="img" aria-label="Espectro en escala logarítmica, de 1 kHz a 1 EHz"><defs><linearGradient id="vis"><stop offset="0" stop-color="#d33" /><stop offset=".35" stop-color="#e8c31c" /><stop offset=".6" stop-color="#2a9d4b" /><stop offset="1" stop-color="#5a3bd0" /></linearGradient></defs>
      <rect class="bar" x="0" y="46" width="640" height="30" rx="5" /><rect [attr.x]="x(4e14)" y="46" [attr.width]="x(7.9e14) - x(4e14)" height="30" fill="url(#vis)" />
      @for (i of items; track i.n) { <rect class="it" [class.on]="i === s()" [attr.x]="x(i.a)" y="46" [attr.width]="w(i)" height="30" /> }
      @for (t of ticks; track t[0]) { <text [attr.x]="x(t[0])" y="102" text-anchor="middle">{{ t[1] }}</text> }
      <path class="pin" [attr.d]="'M' + (x(s().a) + w(s()) / 2) + ' 42l-7 -12h14z'" /><text class="nm" [attr.x]="lx()" y="20" text-anchor="middle">{{ s().n }}</text></svg>
    <div class="row" role="group" aria-label="Tecnologías">@for (i of items; track i.n) { <button class="btn" type="button" [attr.aria-pressed]="i === s()" (click)="s.set(i)">{{ i.n }}</button> }</div>
    <p class="say" aria-live="polite"><strong>{{ hz(s().a) }} a {{ hz(s().b) }}.</strong> Longitud de onda aproximada: {{ wl() }}. {{ s().t }}</p></div>`,
  styles: `svg{width:100%;height:auto;margin-bottom:.8rem;overflow:visible}.bar{fill:var(--bg);stroke:var(--line)}.it{fill:var(--acc);opacity:.35}.it.on{opacity:1}.pin{fill:var(--acc)}svg text{font-size:12.5px;fill:var(--ink-2)}svg .nm{font-size:16px;font-weight:650;fill:var(--ink)}@media(max-width:680px){svg text{font-size:21px}svg .nm{font-size:26px}}`,
})
export class SpectrumLab {
  protected readonly items: Item[] = [
    { n: 'Radio AM', a: 5.3e5, b: 1.7e6, t: 'Ondas de cientos de metros que rodean obstáculos y llegan muy lejos, pero transportan poca información.' },
    { n: 'Radio FM', a: 8.8e7, b: 1.08e8, t: 'Más capacidad que AM y menos alcance.' },
    { n: 'Celular 840 MHz', a: 8.24e8, b: 8.94e8, t: 'Una de las bandas que usa la telefonía móvil. Al ser relativamente baja, cubre bien zonas amplias e interiores.' },
    { n: 'Wi-Fi 2.4 GHz', a: 2.4e9, b: 2.4835e9, t: 'La comparten Wi-Fi, Bluetooth y muchos aparatos. Atraviesa mejor las paredes que la de 5 GHz.' },
    { n: 'Wi-Fi 5 GHz', a: 5.15e9, b: 5.85e9, t: 'Ofrece más espacio y, por lo tanto, más canales. Pierde fuerza antes. Los límites exactos dependen del país.' },
    { n: 'Infrarrojo', a: 3e11, b: 4e14, t: 'El de los controles remotos. No atraviesa paredes. La fibra óptica también trabaja con luz infrarroja.' },
    { n: 'Rayos X', a: 3e16, b: 3e18, t: 'Tan energéticos que pueden dañar tejidos. No se usan para redes; están aquí para dar la escala.' },
  ];
  protected readonly ticks: [number, string][] = [[1e4, '10 kHz'], [1e6, '1 MHz'], [1e9, '1 GHz'], [1e12, '1 THz'], [5.5e14, 'luz visible'], [1e18, '1 EHz']];
  protected readonly s = signal(this.items[3]);
  protected readonly x = (f: number) => ((Math.log10(f) - 3) / 16) * 640;
  protected readonly w = (i: Item) => Math.max(5, this.x(i.b) - this.x(i.a));
  protected readonly lx = computed(() => Math.min(570, Math.max(60, this.x(this.s().a) + this.w(this.s()) / 2)));
  protected readonly hz = (f: number) => { const [d, u] = f >= 1e18 ? [1e18, 'EHz'] : f >= 1e15 ? [1e15, 'PHz'] : f >= 1e12 ? [1e12, 'THz'] : f >= 1e9 ? [1e9, 'GHz'] : f >= 1e6 ? [1e6, 'MHz'] : [1e3, 'kHz']; return `${+(f / (d as number)).toFixed(4)} ${u}`; };
  protected readonly wl = computed(() => { const m = 3e8 / Math.sqrt(this.s().a * this.s().b); return m >= 1 ? `${m.toFixed(m < 10 ? 1 : 0)} m` : m >= .01 ? `${(m * 100).toFixed(1)} cm` : m >= 1e-6 ? `${(m * 1e6).toFixed(0)} µm` : `${(m * 1e9).toFixed(1)} nm`; });
}
