import { Component, computed, signal } from '@angular/core';
import { Player } from '../ui/player';

const S = [
  { t: 'Datos', n: 'El servidor web prepara la respuesta: el encabezado HTTP y la página. Para las capas de abajo son solo bytes, sin significado.' },
  { t: 'Segmento TCP', n: 'TCP antepone 20 bytes: los puertos y el número de secuencia, para ordenar los datos y confirmar que llegaron.' },
  { t: 'Paquete IP', n: 'IP antepone otros 20 bytes, con la dirección de origen y la de destino de todo el viaje.' },
  { t: 'Trama Ethernet', n: 'Ethernet agrega 14 bytes adelante, con las direcciones MAC, y 4 atrás, para detectar errores. Es lo que recibe la capa física.' },
  { t: 'Bits', n: 'La capa física toma la trama como una fila de bits. Antes de ella envía un preámbulo de 8 bytes, para que el receptor se sincronice.' },
  { t: 'Señal', n: '' },
  { t: 'Llegada', n: 'La capa física del destino mide la señal, recupera los bits y entrega la trama completa hacia arriba. No revisa si tiene sentido: eso le toca a la capa de enlace.' },
];
const M = { cobre: ['Cobre', 'Cada grupo de bits se convierte en un nivel de voltaje entre los dos hilos de un par.'], fibra: ['Fibra', 'Cada bit se convierte en un pulso: con luz o con muy poca luz.'], radio: ['Radio', 'Los bits cambian la forma de una onda. Aquí cambia su fase: cuando el bit es 1, la onda se invierte.'] } as const;
type Med = keyof typeof M;
const B = '1101001011100100';
/** De los datos a la señal: cada capa agrega lo suyo y la física convierte el resultado. */
@Component({
  selector: 'lab-to-signal',
  imports: [Player],
  template: `<div class="lab">
    <div class="b" role="img" [attr.aria-label]="'Etapa: ' + S[at()].t">
      @if (at() < 4 || at() === 6) {
        @if (lvl() >= 3) { <span class="e">Ethernet<i>14</i></span> } @if (lvl() >= 2) { <span class="i">IP<i>20</i></span> } @if (lvl() >= 1) { <span class="t">TCP<i>20</i></span> }
        <span class="d">Datos<i>1460</i></span> @if (lvl() >= 3) { <span class="e">FCS<i>4</i></span> }
      } @else { <svg viewBox="0 0 640 130">@for (c of bits; track $index) { <text [attr.x]="20 + $index * 40" [attr.y]="at() === 4 ? 74 : 22" text-anchor="middle">{{ c }}</text> }
        @if (at() === 5) { @if (med() === 'fibra') { @for (c of bits; track $index) { <rect class="l" [class.on]="c === '1'" [attr.x]="$index * 40 + 3" y="42" width="34" height="70" rx="5" /> } } @else { <path [attr.d]="wave()" /> } }</svg> }
    </div>
    <div class="row m" role="group" aria-label="Medio">@for (m of keys; track m) { <button class="btn" type="button" [attr.aria-pressed]="med() === m" (click)="med.set(m); at.set(5)">{{ M[m][0] }}</button> }</div>
    <app-player [total]="S.length" [(at)]="at" [delay]="3600" />
    <p class="say" aria-live="polite"><strong>{{ S[at()].t }}.</strong> {{ at() === 5 ? M[med()][1] : S[at()].n }}</p></div>`,
  styles: `.b{display:flex;gap:4px;align-items:stretch;min-height:120px;margin-bottom:1rem}.b span{display:grid;align-content:center;justify-items:center;border-radius:8px;padding:.8rem .5rem;color:var(--bg);font-weight:650;flex:0 0 auto;min-width:3.7rem}.b i{font:500 .82rem var(--mono)}.d{background:var(--ink-2);flex:1 1 0!important}.t{background:var(--p3)}.i{background:var(--p1)}.e{background:var(--p2)}
    svg{width:100%;height:auto}svg text{font:600 22px var(--mono)}path{fill:none;stroke:var(--acc);stroke-width:3.5;stroke-linejoin:round}.l{fill:var(--bg);stroke:var(--line)}.l.on{fill:#f2b400;stroke:none}.m{margin-bottom:.8rem}@media(max-width:680px){.b span{min-width:0;padding:.6rem .3rem;font-size:.82rem}}`,
})
export class ToSignalLab {
  protected readonly S = S;
  protected readonly M = M;
  protected readonly keys = Object.keys(M) as Med[];
  protected readonly bits = [...B];
  protected readonly at = signal(0);
  protected readonly med = signal<Med>('cobre');
  protected readonly lvl = computed(() => (this.at() === 6 ? 3 : this.at()));
  protected readonly wave = computed(() => {
    if (this.med() === 'cobre') return 'M0 ' + (B[0] === '1' ? 46 : 110) + this.bits.map((c, i) => `V${c === '1' ? 46 : 110}H${(i + 1) * 40}`).join('');
    return 'M' + Array.from({ length: 641 }, (_, x) => `${x} ${(78 - 30 * Math.sin((x / 20) * Math.PI) * (B[Math.min(15, Math.floor(x / 40))] === '1' ? -1 : 1)).toFixed(1)}`).join('L');
  });
}
