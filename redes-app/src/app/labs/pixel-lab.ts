import { Component, computed, signal } from '@angular/core';

const P: Record<string, number[]> = { Corazón: [0, 102, 255, 255, 126, 60, 24, 0], Router: [36, 36, 36, 126, 255, 171, 255, 0], 'Letra ñ': [60, 0, 92, 102, 66, 66, 66, 0], Vacío: [0, 0, 0, 0, 0, 0, 0, 0] };
/** Una imagen en blanco y negro de 8 × 8: un bit por píxel, un byte por fila. */
@Component({
  selector: 'lab-pixel',
  template: `<div class="lab"><div class="w"><div class="g" role="group" aria-label="Imagen de 8 por 8 píxeles">@for (r of rows(); track $index; let y = $index) { @for (b of bits; track b; let x = $index) { <button type="button" [attr.aria-pressed]="on(y, b)" [attr.aria-label]="'Fila ' + (y + 1) + ', columna ' + (x + 1)" (click)="flip(y, b)"></button> } }</div>
      <ol class="num">@for (r of rows(); track $index) { <li><span>{{ bin(r) }}</span> <b>{{ r }}</b></li> }</ol></div>
    <div class="row">@for (k of names; track k) { <button class="btn" type="button" (click)="set(k)">{{ k }}</button> }</div>
    <p class="say">Tu dibujo ocupa <strong>8 bytes</strong>, sin importar qué muestre. {{ ink() }} de los 64 bits valen 1.</p></div>`,
  styles: `.w{display:grid;grid-template-columns:minmax(0,300px) auto;gap:1.6rem;align-items:stretch;margin-bottom:1rem}.g{display:grid;grid-template-columns:repeat(8,1fr);gap:2px}.g button{aspect-ratio:1;border:1px solid var(--line);background:var(--bg);border-radius:3px;padding:0}.g [aria-pressed='true']{background:var(--acc);border-color:var(--acc)}ol{list-style:none;margin:0!important;padding:0!important;display:grid;grid-auto-rows:1fr;align-items:center}li{margin:0!important;white-space:nowrap}li b{display:inline-block;width:3rem;text-align:right;color:var(--acc)}@media(max-width:680px){.w{grid-template-columns:minmax(0,1fr) auto;gap:.7rem}ol{font-size:.8rem}li b{width:2rem}}`,
})
export class PixelLab {
  protected readonly bits = [128, 64, 32, 16, 8, 4, 2, 1];
  protected readonly names = Object.keys(P);
  protected readonly rows = signal(P['Corazón']);
  protected readonly on = (y: number, b: number) => (this.rows()[y] & b) > 0;
  protected readonly bin = (n: number) => n.toString(2).padStart(8, '0');
  protected readonly ink = computed(() => this.rows().reduce((s, r) => s + this.bin(r).split('1').length - 1, 0));
  protected flip(y: number, b: number) { this.rows.update(a => a.map((r, i) => (i === y ? r ^ b : r))); }
  protected set(k: string) { this.rows.set(P[k]); }
}
