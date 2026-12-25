import { Component, computed, signal } from '@angular/core';

/** Solapamiento de canales en la banda de 2.4 GHz. */
@Component({
  selector: 'lab-channel',
  template: `<div class="lab"><svg viewBox="0 0 640 210" role="img" [attr.aria-label]="'Tu red en el canal ' + c() + ', con ' + clash().length + ' redes vecinas superpuestas'">
      @for (v of N; track v.n) { <path class="nb" [class.hit]="clash().includes(v)" [attr.d]="arc(v.c, v.h)" /> }
      <path class="me" [attr.d]="arc(c(), 130)" /><text class="m" [attr.x]="x(c())" y="28" text-anchor="middle">Tu red</text>
      @for (v of N; track v.n) { <text class="hl" [attr.x]="x(v.c)" [attr.y]="168 - v.h - 6" text-anchor="middle">{{ v.n }}</text> }
      @for (k of K; track k) { <text class="k" [class.on]="k === c()" [attr.x]="x(k)" y="194" text-anchor="middle">{{ k }}</text> }<line x1="0" x2="640" y1="170" y2="170" /></svg>
    <label class="field"><span>Canal de tu red <output>{{ c() }}</output></span><input type="range" min="1" max="13" [value]="c()" (input)="c.set(+$any($event.target).value)"></label>
    <p class="say" aria-live="polite">@if (clash().length) { <strong>Se superpone con {{ clash().length === 1 ? 'una red vecina' : clash().length + ' redes vecinas' }}.</strong> {{ partial() ? 'Además el solapamiento es parcial: las redes se estorban sin reconocerse, y eso suele ser peor que compartir el mismo canal.' : 'Al usar el mismo canal, las redes se detectan y se turnan para transmitir.' }} } @else { <strong>Canal libre.</strong> Ninguna red vecina ocupa estas frecuencias. }</p></div>`,
  styles: `svg{width:100%;height:auto;margin-bottom:.6rem}.nb{fill:var(--ink-2);fill-opacity:.12;stroke:var(--ink-2);stroke-width:1.6}.nb.hit{fill:var(--bad);fill-opacity:.18;stroke:var(--bad)}.me{fill:var(--acc);fill-opacity:.2;stroke:var(--acc);stroke-width:3}line{stroke:var(--ink-2)}svg text{font-size:13px}.hl{paint-order:stroke;stroke:var(--soft);stroke-width:5px;stroke-linejoin:round}.k.on{font-weight:800;fill:var(--acc)!important}.m{font-weight:700}@media(max-width:680px){svg text{font-size:23px}}`,
})
export class ChannelLab {
  protected readonly K = Array.from({ length: 13 }, (_, i) => i + 1);
  protected readonly N = [{ n: 'Vecino A', c: 1, h: 88 }, { n: 'Vecino B', c: 6, h: 60 }];
  protected readonly c = signal(4);
  protected readonly x = (c: number) => 80 + (c - 1) * 40;
  protected readonly arc = (c: number, h: number) => { const x = this.x(c); return `M${x - 80} 170C${x - 62} ${170 - h * 1.33} ${x + 62} ${170 - h * 1.33} ${x + 80} 170`; };
  protected readonly clash = computed(() => this.N.filter(v => Math.abs(v.c - this.c()) < 5));
  protected readonly partial = computed(() => this.clash().some(v => v.c !== this.c()));
}
