import { Component, computed, signal } from '@angular/core';

export const num = (s: string): number | null => { const p = s.trim().split('.'); return p.length === 4 && p.every(q => /^\d{1,3}$/.test(q) && +q < 256) ? p.reduce((a, q) => a * 256 + +q, 0) : null; };
export const dot = (n: number) => [24, 16, 8, 0].map(s => Math.floor(n / 2 ** s) % 256).join('.');
export const base = (n: number, len: number) => Math.floor(n / 2 ** (32 - len)) * 2 ** (32 - len);
export interface Row { net: number; len: number; via: string; ifn: string; m: number; x: string }
/** La tabla IPv4 que Windows arma con una dirección, un prefijo y una puerta de enlace. */
export function hostTable(ip: number, len: number, gw: number | null): Row[] {
  const me = dot(ip), net = base(ip, len), end = net + 2 ** (32 - len) - 1, L = 'En vínculo', lo = '127.0.0.1';
  return [
    ...(gw === null ? [] : [{ net: 0, len: 0, via: dot(gw), ifn: me, m: 25, x: 'La ruta predeterminada. Coincide con cualquier destino, así que se usa cuando no hay nada más específico.' }]),
    { net: num('127.0.0.0')!, len: 8, via: L, ifn: lo, m: 331, x: 'Todo lo que empieza con 127 se queda dentro del equipo.' },
    { net: num(lo)!, len: 32, via: L, ifn: lo, m: 331, x: 'La dirección de bucle invertido, ella sola.' },
    { net: num('127.255.255.255')!, len: 32, via: L, ifn: lo, m: 331, x: 'La difusión de la red 127. No sale del equipo.' },
    { net, len, via: L, ifn: me, m: 281, x: 'Tu red local. No hay siguiente salto: el equipo entrega la trama directamente a cada vecino.' },
    { net: ip, len: 32, via: L, ifn: me, m: 281, x: 'Tu propia dirección. Lo que envías a ella no sale al cable.' },
    { net: end, len: 32, via: L, ifn: me, m: 281, x: 'La difusión de tu red: una trama para todos los vecinos.' },
    { net: num('224.0.0.0')!, len: 4, via: L, ifn: me, m: 281, x: 'La multidifusión: grupos de equipos, de 224.0.0.0 a 239.255.255.255.' },
    { net: num('255.255.255.255')!, len: 32, via: L, ifn: me, m: 281, x: 'La difusión limitada. La usa, por ejemplo, un equipo que todavía no tiene dirección.' },
  ];
}
export const best = (t: Row[], d: number) => t.reduce((w, r, i) => (base(d, r.len) === r.net && (w < 0 || r.len > t[w].len || (r.len === t[w].len && r.m < t[w].m)) ? i : w), -1);
const mask = (len: number) => dot(base(2 ** 32 - 1, len));
/** Arma la tabla de un host a partir de tres datos y busca en ella. */
@Component({
  selector: 'lab-host-table',
  template: `<div class="lab"><div class="three"><label class="field"><span>Dirección</span><input class="num" type="text" autocomplete="off" maxlength="15" [value]="ip()" (input)="ip.set($any($event.target).value)"></label><label class="field"><span>Prefijo <output>/{{ len() }}</output></span><input type="range" min="8" max="30" [value]="len()" (input)="len.set(+$any($event.target).value)"></label><label class="field"><span>Puerta de enlace</span><input class="num" type="text" autocomplete="off" maxlength="15" placeholder="vacía" [value]="gw()" (input)="gw.set($any($event.target).value)"></label></div>
    @if (err()) { <p class="bad er">{{ err() }}</p> }
    <label class="field to"><span>Destino del paquete</span><input class="num" type="text" autocomplete="off" maxlength="15" [value]="to()" (input)="to.set($any($event.target).value)"></label>
    <div class="row" role="group" aria-label="Destinos de ejemplo">@for (p of P; track p) { <button class="btn num" type="button" [attr.aria-pressed]="to() === p" (click)="to.set(p)">{{ p }}</button> }</div>
    <div class="sc" tabindex="0" role="region" aria-label="Tabla de rutas del equipo"><table class="num"><thead><tr><th>Destino de red</th><th>Máscara</th><th>Puerta de enlace</th><th>Interfaz</th><th>Métrica</th></tr></thead>
      <tbody>@for (r of rows(); track $index; let i = $index) { <tr [class.win]="win() === i" [class.hit]="hits()[i]"><td>{{ dot(r.net) }}</td><td>{{ mask(r.len) }}</td><td>{{ r.via }}</td><td>{{ r.ifn }}</td><td>{{ r.m }}</td></tr> }</tbody></table></div>
    <p class="say" aria-live="polite">@if (win() >= 0) { <strong>{{ dot(rows()[win()].net) }}/{{ rows()[win()].len }}</strong> {{ rows()[win()].x }} {{ n() > 1 ? 'Coinciden ' + n() + ' líneas y gana la más específica.' : '' }} } @else if (!valid()) { Escribe un destino IPv4. } @else { <strong class="bad">Ninguna línea coincide.</strong> Sin puerta de enlace no hay ruta predeterminada, y el paquete ni siquiera sale. }</p></div>`,
  styles: `.three{display:grid;grid-template-columns:repeat(3,1fr);gap:1rem 1.4rem;margin-bottom:1rem}.to{max-width:20rem;margin-bottom:.7rem}.er{margin-bottom:.8rem!important}.sc{overflow-x:auto;margin-top:1.1rem}table{min-width:640px;font-size:.93rem!important}th,td{padding:.4rem .8rem!important;min-width:0!important;white-space:nowrap}th{font-family:var(--sans)}tr.hit td{background:color-mix(in oklab,var(--p1) 14%,transparent)}tr.win td{background:var(--acc);color:var(--bg)}.say .bad{color:var(--bad)}@media(max-width:680px){.three{grid-template-columns:1fr}}`,
})
export class HostTableLab {
  protected readonly dot = dot; protected readonly mask = mask;
  protected readonly P = ['10.50.11.30', '198.51.100.10', '127.0.0.1', '10.50.100.5'];
  protected readonly ip = signal('10.50.11.21'); protected readonly len = signal(24); protected readonly gw = signal('10.50.11.1'); protected readonly to = signal('10.50.11.30');
  private last = 0;
  protected readonly rows = computed(() => { const a = num(this.ip()); if (a !== null) this.last = a; return hostTable(a ?? this.last, this.len(), num(this.gw())); });
  protected readonly err = computed(() => {
    const a = num(this.ip()), g = num(this.gw());
    if (a === null) return 'La dirección no es válida. La tabla muestra la última correcta.';
    if (this.gw().trim() && g === null) return 'La puerta de enlace no es válida. Se la considera vacía.';
    if (a === base(a, this.len()) || a === base(a, this.len()) + 2 ** (32 - this.len()) - 1) return 'Con ese prefijo, tu dirección es la de la red o la de difusión. Un equipo no puede usarla.';
    return g !== null && base(g, this.len()) !== base(a, this.len()) ? 'La puerta de enlace quedó fuera de tu red. La línea aparece en la tabla, pero no sirve: nadie va a contestar.' : '';
  });
  protected readonly valid = computed(() => num(this.to()) !== null);
  protected readonly win = computed(() => { const d = num(this.to()); return d === null ? -1 : best(this.rows(), d); });
  protected readonly hits = computed(() => { const d = num(this.to()); return this.rows().map(r => d !== null && base(d, r.len) === r.net); });
  protected readonly n = computed(() => this.hits().filter(Boolean).length);
}
