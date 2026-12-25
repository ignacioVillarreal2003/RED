import { Component, computed, signal } from '@angular/core';
import { strip6 } from '../core/ipv6';

const EX = [0x2001, 0x0db8, 0x00a3, 0xcafe, 0x0000, 0xffff];
const hx = (n: number) => n.toString(16).padStart(4, '0');
/** Dieciséis bits, cuatro dígitos, un hexteto. */
@Component({
  selector: 'lab-hextet',
  template: `<div class="lab"><div class="row" role="group" aria-label="Ejemplos">@for (e of EX; track e) { <button class="btn num" type="button" [attr.aria-pressed]="v() === e" (click)="v.set(e)">{{ hx(e) }}</button> }</div>
    <div class="g">@for (d of nib(); track $index; let i = $index) { <div [style.--c]="'var(--p' + (i + 1) + ')'" role="group" [attr.aria-label]="'Dígito ' + (i + 1)"><div class="b">@for (w of [8, 4, 2, 1]; track w) { <button type="button" [attr.aria-pressed]="on(d, w)" [attr.aria-label]="'Dígito ' + (i + 1) + ', bit de valor ' + w" (click)="flip(i, w)"><small>{{ w }}</small><b class="num">{{ on(d, w) ? 1 : 0 }}</b></button> }</div><p class="h num">{{ d.toString(16) }}</p><p class="s num">vale {{ d }}</p></div> }</div>
    <p class="say" aria-live="polite">El hexteto es <strong class="num">{{ hx(v()) }}</strong>.@if (cut() !== hx(v())) { Se puede abreviar como <strong class="num">{{ cut() }}</strong>. } Para completar una dirección hacen falta ocho como este.</p></div>`,
  styles: `.g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.6rem;margin:1.1rem 0}.g>div{background:var(--bg);border-top:4px solid var(--c);border-radius:10px;padding:.7rem;text-align:center}.b{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:3px}.b button{border:1px solid var(--line);background:none;border-radius:6px;padding:.25rem 0;display:grid;line-height:1.25}.b small{font-size:.78rem;color:var(--ink-2)}.b b{font-size:1.15rem}.b [aria-pressed='true']{background:var(--c);border-color:var(--c);color:var(--bg)}.b [aria-pressed='true'] small{color:inherit}.h{font-size:2.6rem;font-weight:700;line-height:1.3;color:var(--c)}.s{font-size:.88rem;color:var(--ink-2)}@media(max-width:680px){.g{grid-template-columns:repeat(2,minmax(0,1fr))}.b button{min-height:44px}}`,
})
export class HextetLab {
  protected readonly EX = EX;
  protected readonly hx = hx;
  protected readonly v = signal(0x0db8);
  protected readonly nib = computed(() => [12, 8, 4, 0].map(s => (this.v() >> s) & 15));
  protected readonly cut = computed(() => strip6(hx(this.v())));
  protected on(d: number, w: number) { return (d & w) > 0; }
  protected flip(i: number, w: number) { this.v.update(v => v ^ (w << (12 - i * 4))); }
}
