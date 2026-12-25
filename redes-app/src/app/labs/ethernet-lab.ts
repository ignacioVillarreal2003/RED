import { Component, computed, signal } from '@angular/core';

const F = [
  { n: 'Preámbulo', d: 'Siete bytes con el patrón 1010… repetido. La tarjeta receptora los usa para ajustar su ritmo al de los bits que llegan, como un director que marca unos compases antes de empezar.', c: 'var(--ink-2)' },
  { n: 'SFD', d: 'Delimitador de inicio de trama. Termina en 11 y rompe el patrón anterior. Es la señal de que lo próximo ya es información.', c: 'var(--ink-2)' },
  { n: 'MAC de destino', d: 'La tarjeta de esta red a la que va la trama. Está primero para que quien la recibe decida cuanto antes si le interesa.', c: 'var(--p1)' },
  { n: 'MAC de origen', d: 'La tarjeta que creó la trama. Gracias a este campo, los switches aprenden dónde está cada equipo.', c: 'var(--p2)' },
  { n: 'Tipo o longitud', d: 'Dos usos posibles. Lo habitual es que indique qué hay en los datos: IPv4, IPv6 u otra cosa.', c: 'var(--p3)' },
  { n: 'Datos', d: 'El paquete encapsulado. Ethernet no lo lee ni le importa qué es: solo lo entrega.', c: 'var(--acc)' },
  { n: 'FCS', d: 'Secuencia de verificación de trama. El receptor repite un cálculo y lo compara con este valor. Si no coincide, descarta la trama.', c: 'var(--p1)' },
];
/** Campos de una trama Ethernet y su tamaño según los datos. */
@Component({
  selector: 'lab-ethernet',
  template: `<div class="lab"><div class="row" role="group" aria-label="Unidad"><button class="btn" type="button" [attr.aria-pressed]="!bits()" (click)="bits.set(false)">Bytes</button><button class="btn" type="button" [attr.aria-pressed]="bits()" (click)="bits.set(true)">Bits</button></div>
    <div class="f" role="group" aria-label="Campos de la trama">@for (f of F; track f.n; let i = $index) { <button type="button" [style.--c]="f.c" [class.wide]="i === 5" [attr.aria-pressed]="i === s()" (click)="s.set(i)"><span>{{ f.n }}</span><b class="num">{{ u(size(i)) }}</b></button> }</div>
    <label class="field"><span>Datos que quieres enviar <output>{{ n() }} bytes</output></span><input type="range" min="0" max="2000" step="10" [value]="n()" (input)="n.set(+$any($event.target).value)"></label>
    <dl><div><dt>Tamaño de la trama</dt><dd class="num">{{ over() ? 'Demasiado grande' : u(18 + pay()) + (bits() ? ' bits' : ' bytes') }}</dd></div><div><dt>Relleno</dt><dd class="num">{{ pad() ? u(pad()) + (bits() ? ' bits' : ' bytes') : 'Ninguno' }}</dd></div></dl>
    <p class="say" aria-live="polite">@if (over()) { <strong class="bad">No cabe.</strong> El máximo habitual son 1500 bytes de datos. Hay que repartirlos en {{ Math.ceil(n() / 1500) }} tramas. } @else { <strong>{{ F[s()].n }}.</strong> {{ F[s()].d }}{{ pad() && s() === 5 ? ' Como hay menos de 46 bytes, se completa con ceros.' : '' }} }</p></div>`,
  styles: `.say .bad{color:var(--bad)}.f{display:flex;gap:4px;margin:1.1rem 0}.f button{flex:1 1 0;min-width:0;border:0;border-top:7px solid var(--c);background:var(--bg);border-radius:6px;padding:.6rem .3rem;display:grid;align-content:space-between;gap:.5rem;min-height:96px;line-height:1.2;font-size:.92rem}.f .wide{flex-grow:2.2}.f button:hover{background:var(--tint)}.f [aria-pressed='true']{background:var(--c);color:var(--bg)}.f b{font-size:1.02rem}dl{display:flex;flex-wrap:wrap;gap:.4rem 2.4rem;margin:.6rem 0 0!important}dt{margin:0!important;font-weight:400!important;font-size:.93rem;color:var(--ink-2)}dd{margin:0!important;font-size:1.1rem}
    @media(max-width:780px){.f{flex-direction:column}.f button{border-top:0;border-left:8px solid var(--c);min-height:44px;grid-template-columns:1fr auto;padding:.5rem .8rem;text-align:left;flex:none;align-items:center;font-size:1rem}}`,
})
export class EthernetLab {
  protected readonly F = F;
  protected readonly Math = Math;
  protected readonly s = signal(5);
  protected readonly bits = signal(false);
  protected readonly n = signal(1500);
  protected readonly over = computed(() => this.n() > 1500);
  protected readonly pay = computed(() => Math.min(1500, Math.max(46, this.n())));
  protected readonly pad = computed(() => Math.max(0, 46 - this.n()));
  protected size(i: number) { return [7, 1, 6, 6, 2, this.pay(), 4][i]; }
  protected u(x: number) { const v = String(this.bits() ? x * 8 : x); return v.length > 4 ? v.replace(/\B(?=(\d{3})+$)/g, ' ') : v; }
}
