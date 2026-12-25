import { Component, computed, signal } from '@angular/core';

/** Ocho interruptores que forman un byte. */
@Component({
  selector: 'lab-byte',
  template: `<div class="lab">
    <div class="b">@for (w of weights; track w; let i = $index) { <button type="button" [attr.aria-pressed]="on(i)" [attr.aria-label]="'Posición de valor ' + w" (click)="flip(w)"><span>{{ w }}</span><b class="num">{{ on(i) ? 1 : 0 }}</b></button> }</div>
    <p class="sum num">{{ sum() }} = {{ v() }}</p>
    <p class="say" aria-live="polite">Como número vale <strong>{{ v() }}</strong>. Como carácter ASCII es <strong>{{ char() }}</strong>.</p>
    <div class="row">Probar con @for (c of ['A', 'a', '9', '#']; track c) { <button class="btn num" type="button" (click)="set(c)">{{ c }}</button> }</div></div>`,
  styles: `.b{display:grid;grid-template-columns:repeat(8,1fr);gap:.4rem}.b button{border:1px solid var(--line);background:var(--bg);border-radius:8px;padding:.6rem 0;display:grid;gap:.1rem;transition:background .15s}.b span{color:var(--ink-2);font-size:.9rem}.b b{font-size:1.9rem;line-height:1.2}.b [aria-pressed='true']{background:var(--acc);border-color:var(--acc);color:var(--bg)}.b [aria-pressed='true'] span{color:inherit}.sum{margin:1rem 0 0!important;min-height:1.7em}.say{min-height:0;margin-bottom:1rem!important}@media(max-width:680px){.b{grid-template-columns:repeat(4,1fr)}}`,
})
export class ByteLab {
  protected readonly weights = [128, 64, 32, 16, 8, 4, 2, 1];
  protected readonly v = signal(65);
  protected readonly on = (i: number) => (this.v() & this.weights[i]) > 0;
  protected readonly sum = computed(() => this.weights.filter(w => this.v() & w).join(' + ') || '0');
  protected readonly char = computed(() => { const v = this.v(); return v > 127 ? 'ninguno: ASCII llega hasta 127' : v < 32 || v === 127 ? 'un código de control, sin dibujo' : v === 32 ? 'el espacio' : String.fromCharCode(v); });
  protected flip(w: number) { this.v.update(v => v ^ w); }
  protected set(c: string) { this.v.set(c.charCodeAt(0)); }
}
