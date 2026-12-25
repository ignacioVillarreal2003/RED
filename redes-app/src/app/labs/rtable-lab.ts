import { Component, computed, signal } from '@angular/core';

const R = [{ c: 'C', net: '10.0.0.0', b: 8, out: 'FastEthernet0/0', via: '' }, { c: 'C', net: '172.16.0.0', b: 16, out: 'FastEthernet0/1', via: '' }, { c: 'S', net: '10.50.0.0', b: 16, out: 'FastEthernet0/1', via: '172.16.1.253' }, { c: 'O', net: '192.168.50.0', b: 24, out: 'FastEthernet0/1', via: '172.16.1.253' }, { c: 'S*', net: '0.0.0.0', b: 0, out: 'FastEthernet0/1', via: '172.16.1.254' }];
const P = ['10.1.21.3', '172.16.1.5', '10.50.3.8', '192.168.50.7', '210.100.5.5'];
const num = (s: string): number | null => { const p = s.trim().split('.'); return p.length === 4 && p.every(q => /^\d{1,3}$/.test(q) && +q < 256) ? p.reduce((a, q) => a * 256 + +q, 0) : null; };
/** Búsqueda en una tabla de enrutamiento: coincidencias y ganadora. */
@Component({
  selector: 'lab-rtable',
  template: `<div class="lab"><label class="field in"><span>IP de destino</span><input class="num" type="text" autocomplete="off" maxlength="15" [value]="ip()" (input)="ip.set($any($event.target).value)"></label>
    <div class="row" role="group" aria-label="Ejemplos">@for (p of P; track p) { <button class="btn num" type="button" [attr.aria-pressed]="ip() === p" (click)="ip.set(p)">{{ p }}</button> }</div>
    <ul>@for (r of R; track r.net; let i = $index) { <li [class.win]="win() === i" [class.off]="!on()[i]"><label><input type="checkbox" [checked]="on()[i]" [disabled]="i < 2" [attr.aria-label]="'Ruta ' + r.net + '/' + r.b" (change)="flip(i)"><b class="num">{{ r.c }}</b></label><span class="n num">{{ r.net }}/{{ r.b }}</span><span class="o">{{ r.via ? 'por ' + r.via : 'conectada' }}<small>{{ r.out }}</small></span><em>{{ st(i) }}</em></li> }</ul>
    <p class="say" aria-live="polite"><strong [class]="msg()[0] ? 'ok' : 'bad'">{{ msg()[1] }}</strong> {{ msg()[2] }}</p></div>`,
  styles: `.in{max-width:21rem;margin-bottom:.8rem}ul{list-style:none;padding:0!important;margin:1.1rem 0!important;display:grid;gap:.45rem}li{margin:0!important;padding:.55rem .8rem!important;border:2px solid var(--line);background:var(--bg);border-radius:10px;display:grid;grid-template-columns:4.2rem minmax(0,1.2fr) minmax(0,1.4fr) 6.5rem;gap:.3rem .7rem;align-items:center;line-height:1.35}li::before{content:none!important}label{display:flex;align-items:center;gap:.5rem}.n{font-weight:650}.o{font-size:.93rem;display:grid}.o small{color:var(--ink-2);font-size:.85rem}em{font-style:normal;font-size:.92rem;color:var(--ink-2);text-align:right}.win{border-color:var(--acc);background:var(--tint)}.win em{color:var(--acc);font-weight:650}.off .n,.off .o{opacity:.45}.say .ok{color:var(--ok)}.say .bad{color:var(--bad)}@media(max-width:620px){li{grid-template-columns:4.2rem minmax(0,1fr)}em{text-align:left;grid-column:2}.o{grid-column:2}}`,
})
export class RtableLab {
  protected readonly R = R; protected readonly P = P;
  protected readonly ip = signal(P[0]);
  protected readonly on = signal([true, true, true, true, true]);
  protected flip(i: number) { this.on.update(a => a.map((v, j) => (j === i ? !v : v))); }
  private readonly hit = computed(() => { const d = num(this.ip()); return R.map((r, i) => d !== null && this.on()[i] && Math.floor(d / 2 ** (32 - r.b)) === Math.floor(num(r.net)! / 2 ** (32 - r.b))); });
  protected readonly win = computed(() => { let w = -1; this.hit().forEach((h, i) => { if (h && (w < 0 || R[i].b > R[w].b)) w = i; }); return this.special() ? -1 : w; });
  private readonly special = computed(() => { const d = num(this.ip()); return d === null || Math.floor(d / 2 ** 24) === 127 || d >= 224 * 2 ** 24 || d < 2 ** 24; });
  protected st(i: number) { return this.special() ? '' : !this.on()[i] ? 'Quitada' : i === this.win() ? 'Se usa' : this.hit()[i] ? 'Coincide' : 'No coincide'; }
  protected readonly msg = computed<[boolean, string, string]>(() => {
    const ip = this.ip().trim(), w = this.win(), n = this.hit().filter(Boolean).length;
    if (num(ip) === null) return [false, 'Escribe una dirección IPv4.', 'Son cuatro números del 0 al 255.'];
    if (this.special()) return [false, 'No se enruta como las demás.', 'Es una dirección reservada, de multidifusión o de difusión.'];
    if (w < 0) return [false, 'Descartado.', 'Ninguna ruta coincide y no hay una ruta predeterminada.'];
    const r = R[w];
    if (w === 4) return [true, 'Va por la ruta predeterminada.', 'El router no conoce esa red. Se la entrega a otro que quizá sepa más.'];
    if (w === 0 && ip.startsWith('10.50.')) return [false, 'Sale por el lugar equivocado.', 'Sin la ruta específica, 10.50.0.0/16 parece parte de 10.0.0.0/8. El router busca al equipo en FastEthernet0/0, donde nadie contesta. No usa la predeterminada, porque ya encontró una coincidencia.'];
    if (r.via) return [true, `Se lo entrega a ${r.via}.`, n > 1 ? `Coinciden ${n} rutas. Gana la /${r.b}, porque es la más específica.` : 'Es el siguiente salto hacia esa red.'];
    return [true, `Entrega directa por ${r.out}.`, 'La red está conectada al router. Solo falta averiguar la MAC del destino con ARP.' + (n > 1 ? ' La ruta predeterminada también coincide, pero es la menos específica.' : '')];
  });
}
