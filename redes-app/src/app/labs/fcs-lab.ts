import { Component, computed, signal } from '@angular/core';

const MSG = 'Dosis: 5 mg';
/** CRC-32, el mismo cálculo que usa Ethernet. */
function crc(b: number[]) {
  let c = ~0;
  for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1; }
  return (~c >>> 0).toString(16).toUpperCase().padStart(8, '0');
}
/** Un bit alterado en el camino y la comprobación en el destino. */
@Component({
  selector: 'lab-fcs',
  template: `<div class="lab"><div class="m" role="group" aria-label="Mensaje en el camino">@for (c of got(); track $index; let i = $index) { <button type="button" [class.x]="c !== src[i]" [attr.aria-label]="'Alterar ' + (src[i] === 32 ? 'el espacio' : ch(src[i]))" (click)="flip(i)"><b>{{ ch(c) }}</b><span class="num">{{ c.toString(2).padStart(8, '0') }}</span></button> }</div>
    <dl><div><dt>FCS que escribió el origen</dt><dd class="num">{{ sent }}</dd></div><div><dt>FCS que calcula el destino</dt><dd class="num" [class]="ok() ? 'ok' : 'bad'">{{ calc() }}</dd></div></dl>
    <div class="row"><button class="btn" type="button" [disabled]="ok()" (click)="got.set(src)">Reparar el mensaje</button></div>
    <p class="say" aria-live="polite">@if (ok()) { <strong class="ok">Coinciden: la trama se acepta.</strong> Selecciona un carácter para cambiar uno solo de sus bits. } @else { <strong class="bad">No coinciden: la trama se descarta.</strong> El destino no sabe qué bit falló ni intenta corregirlo. Tampoco avisa: si hacía falta, será TCP quien note el hueco y repita el envío. }</p></div>`,
  styles: `.m{display:grid;grid-template-columns:repeat(auto-fill,minmax(72px,1fr));gap:4px}button{line-height:1.2}.m button{border:2px solid var(--line);background:var(--bg);border-radius:8px;padding:.4rem .35rem;display:grid;justify-items:center;gap:.2rem}.say .bad{color:var(--bad)}.m b{font-size:1.25rem;min-height:1.5rem}.m span{font-size:.72rem;font-weight:500;color:var(--ink-2)}.m button:hover{border-color:var(--acc)}.m .x{border-color:var(--bad);color:var(--bad)}dl{display:flex;flex-wrap:wrap;gap:.6rem 2.6rem;margin:1.1rem 0!important}dt{margin:0!important;font-weight:400!important;font-size:.93rem;color:var(--ink-2)}dd{margin:0!important;font-size:1.25rem}`,
})
export class FcsLab {
  protected readonly src = [...MSG].map(c => c.charCodeAt(0));
  protected readonly sent = crc(this.src);
  protected readonly got = signal(this.src);
  protected readonly calc = computed(() => crc(this.got()));
  protected readonly ok = computed(() => this.calc() === this.sent);
  protected ch(c: number) { return c === 32 ? '␣' : String.fromCharCode(c); }
  /** Cambia el segundo bit, para que siempre resulte un carácter visible. */
  protected flip(i: number) { this.got.update(a => a.map((c, k) => (k === i ? c ^ (c === 32 ? 16 : 2) : c))); }
}
