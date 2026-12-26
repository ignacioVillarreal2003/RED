import { Component, computed, signal } from '@angular/core';
import { Player } from '../ui/player';

/** Tiempos de 802.11 en 5 GHz, en microsegundos. */
export const WIFI = { slot: 9, sifs: 16, difs: 34, pre: 20, ack: 28, over: 36 };
/** Aire que ocupa una trama con `bytes` de datos a `mbps`, con una espera al azar de `bo` turnos. */
export function air(bytes: number, mbps: number, bo = 7.5) { const back = bo * WIFI.slot, data = WIFI.pre + ((bytes + WIFI.over) * 8) / mbps, total = WIFI.difs + back + data + WIFI.sifs + WIFI.ack; return { difs: WIFI.difs, back, data, sifs: WIFI.sifs, ack: WIFI.ack, total, real: (bytes * 8) / total }; }
const nf = (n: number, d = 0) => n.toLocaleString('es', { maximumFractionDigits: d, minimumFractionDigits: d }).replace(',', '.');
const S = [
  ['Esperar', 'El canal se liberó. Todos aguardan una pausa fija de 34 µs, llamada DIFS. Es la garantía de que nadie está por responder.'],
  ['Sortear', 'Cada uno descuenta un número al azar de turnos de 9 µs. A sacó 3, B sacó 9 y C sacó 6. El que llega antes a cero, habla.'],
  ['Transmitir y reservar', 'A envía su trama. Al comienzo declara cuánto va a durar todo, contando la respuesta. B y C lo leen, congelan su cuenta y dan el canal por ocupado durante todo ese tiempo.'],
  ['Confirmar', 'Tras una pausa más corta, de 16 µs, el punto de acceso responde con un acuse. Como es más corta que la DIFS, nadie puede colarse antes.'],
  ['Otra ronda', 'Se libera el canal. B y C retoman la cuenta donde la dejaron, en 6 y en 3. Por eso el que perdió una ronda tiene ventaja en la siguiente.'],
];
/** Una ronda de CSMA/CA con su reserva de tiempo, y lo que cuesta. */
@Component({
  selector: 'lab-reserve',
  imports: [Player],
  template: `<div class="lab"><svg viewBox="0 0 640 236" role="img" [attr.aria-label]="S[at()][0]">
      @for (r of ['A', 'B', 'C', 'AP']; track r; let i = $index) { <text class="n" x="0" [attr.y]="i * 56 + 36">{{ r }}</text><line x1="46" [attr.y1]="i * 56 + 50" x2="640" [attr.y2]="i * 56 + 50" /> }
      @for (b of shown(); track $index) { <rect [class]="b.c" [attr.x]="b.x" [attr.y]="b.r * 56 + 14" [attr.width]="b.w" height="36" rx="4" /><text [class.w]="b.c === 'tx' || b.c === 'ak'" [attr.x]="b.x + b.w / 2" [attr.y]="b.r * 56 + 38" text-anchor="middle">{{ b.t }}</text> }</svg>
    <app-player [total]="S.length" [(at)]="at" [delay]="5200" /><p class="say" aria-live="polite"><strong>{{ S[at()][0] }}.</strong> {{ S[at()][1] }}</p>
    <hr><p class="h">¿Cuánto cuesta esa cortesía?</p>
    <div class="two"><label class="field"><span>Datos en la trama <output>{{ bytes() }} bytes</output></span><input type="range" min="60" max="1500" step="20" [value]="bytes()" (input)="bytes.set(+$any($event.target).value)"></label><label class="field"><span>Velocidad de la radio</span><select (change)="mbps.set(+$any($event.target).value)">@for (v of [54, 300, 866, 1200]; track v) { <option [value]="v" [selected]="v === mbps()">{{ v }} Mbps</option> }</select></label></div>
    <div class="bar" role="img" [attr.aria-label]="'Transmisión: ' + pct() + ' por ciento del tiempo'">@for (p of cost(); track p.n) { <i [style.flex-grow]="p.v" [class]="p.c"></i> }</div>
    <ul>@for (p of cost(); track p.n) { <li><i [class]="p.c"></i>{{ p.n }} <b class="num">{{ nf(p.v) }} µs</b></li> }</ul>
    <p class="say">La radio va a {{ mbps() }} Mbps, pero los datos avanzan a <strong class="num">{{ nf(a().real, 1) }} Mbps</strong>.</p></div>`,
  styles: `svg{display:block;width:100%;height:auto;margin-bottom:.8rem}line{stroke:var(--line);stroke-width:2}svg text{font-size:14px;font-weight:600}svg .n{font:650 17px var(--mono)}svg .w{fill:var(--bg)}rect.df{fill:var(--bg);stroke:var(--ink-2)}rect.bk{fill:color-mix(in oklab,var(--p2) 35%,var(--bg))}rect.tx,i.tx{fill:var(--p1);background:var(--p1)}rect.nav{fill:color-mix(in oklab,var(--ink-2) 25%,var(--bg));stroke:var(--ink-2);stroke-dasharray:5 4}rect.ak,i.ak{fill:var(--p3);background:var(--p3)}i.df{background:var(--ink-2)}i.bk{background:var(--p2)}
    hr{border:0;border-top:1px solid var(--line);margin:1.2rem 0}.h{font-weight:650;margin-bottom:.8rem!important}.bar{display:flex;height:42px;gap:2px;border-radius:8px;overflow:hidden;margin-top:1rem}.bar i{flex-basis:2px}ul{list-style:none;padding:0!important;display:flex;flex-wrap:wrap;gap:.2rem 1.4rem;margin:.8rem 0!important;font-size:.95rem}li{margin:0!important;padding:0!important}li i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:.4rem}@media(max-width:680px){svg text{font-size:27px}svg .n{font-size:27px}}`,
})
export class ReserveLab {
  protected readonly S = S;
  protected readonly nf = nf;
  protected readonly at = signal(0);
  protected readonly bytes = signal(1500);
  protected readonly mbps = signal(866);
  protected readonly shown = computed(() => {
    const k = this.at(), o: { r: number; x: number; w: number; c: string; t: string; k: number }[] = [];
    for (const r of [0, 1, 2]) o.push({ r, x: 50, w: 70, c: 'df', t: 'DIFS', k: 0 }, { r, x: 122, w: 74, c: 'bk', t: ['3', '9 a 6', '6 a 3'][r], k: 1 });
    o.push({ r: 0, x: 198, w: 170, c: 'tx', t: 'Trama de A', k: 2 }, { r: 1, x: 198, w: 272, c: 'nav', t: 'Reservado', k: 2 }, { r: 2, x: 198, w: 272, c: 'nav', t: 'Reservado', k: 2 }, { r: 3, x: 398, w: 72, c: 'ak', t: 'ACK', k: 3 });
    for (const r of [1, 2]) o.push({ r, x: 474, w: 70, c: 'df', t: 'DIFS', k: 4 }, { r, x: 546, w: 74, c: 'bk', t: ['', '6 a 3', '3 a 0'][r], k: 4 });
    return o.filter(b => b.k <= k);
  });
  protected readonly a = computed(() => air(this.bytes(), this.mbps()));
  protected readonly cost = computed(() => { const a = this.a(); return [{ n: 'Pausas', v: a.difs + a.sifs, c: 'df' }, { n: 'Sorteo, en promedio', v: a.back, c: 'bk' }, { n: 'Trama', v: a.data, c: 'tx' }, { n: 'Acuse', v: a.ack, c: 'ak' }]; });
  protected readonly pct = computed(() => nf((100 * this.a().data) / this.a().total));
}
