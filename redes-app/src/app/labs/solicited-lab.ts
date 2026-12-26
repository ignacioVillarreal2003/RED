import { Component, computed, signal } from '@angular/core';
import { parse6, zip6 } from '../core/ipv6';

/** Grupo de nodo solicitado y MAC de multidifusión de una dirección. */
export function asks(h: string[]) {
  const t = (h[6] + h[7]).slice(2);
  return { tail: t, group: zip6(['ff02', '0000', '0000', '0000', '0000', '0001', 'ff' + t.slice(0, 2), t.slice(2)]), mac: '33:33:ff:' + t.match(/../g)!.join(':') };
}
const N: [string, string][] = [['PC2', '2001:db8:50:11::22'], ['Impresora', '2001:db8:50:11::30'], ['Teléfono', '2001:db8:50:11:4c1e:9a02:77d5:10ab'], ['Portátil', '2001:db8:50:11:e3b0:41ff:6c20:30'], ['R1', '2001:db8:50:11::1']];
/** A quién le llega la pregunta «¿qué MAC tiene esta dirección?». */
@Component({
  selector: 'lab-solicited',
  template: `<div class="lab"><p class="h">PC1 busca la MAC de</p><div class="row" role="group" aria-label="Dirección buscada">@for (n of N; track n[0]) { <button class="btn" type="button" [attr.aria-pressed]="t() === n[1]" (click)="t.set(n[1])">{{ n[0] }}</button> }</div>
    <label class="field"><span>Dirección buscada</span><input class="num" type="text" autocomplete="off" spellcheck="false" maxlength="42" [value]="t()" (input)="t.set($any($event.target).value)"></label>
    @if (r(); as x) {
      <dl class="num"><div><dt>Últimos 24 bits</dt><dd class="hi">{{ x.tail }}</dd></div><div><dt>Paquete IPv6 dirigido a</dt><dd>{{ x.group }}</dd></div><div><dt>Trama Ethernet dirigida a</dt><dd>{{ x.mac }}</dd></div></dl>
      <ul>@for (n of rows(); track n.n) { <li [class]="n.s"><b>{{ n.n }}</b><span class="num">{{ n.a }}</span><em>{{ n.x }}</em></li> }</ul>
      <p class="say" aria-live="polite">{{ msg() }}</p>
    } @else { <p class="say bad" aria-live="polite">{{ err() }}</p> }</div>`,
  styles: `.h{font-weight:600;margin-bottom:.5rem!important}.field{margin-top:.9rem}input{width:100%;max-width:30rem}dl{margin:1.1rem 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:.7rem 1.4rem}dt{margin:0;font-family:var(--sans);font-weight:400;font-size:.93rem;color:var(--ink-2)}dd{margin:0;overflow-wrap:anywhere}.hi{color:var(--acc)}ul{list-style:none;padding:0!important;margin:0!important;display:grid;gap:.4rem}li{margin:0!important;padding:.55rem .85rem!important;border:2px solid var(--line);border-radius:10px;background:var(--bg);display:grid;grid-template-columns:6.5rem 1fr;gap:0 1rem}li span{font-size:.92rem;color:var(--ink-2);overflow-wrap:anywhere}em{font-style:normal;grid-column:2}li.me{border-color:var(--ok)}li.up{border-color:var(--p2)}.bad{color:var(--bad)}@media(max-width:680px){li{grid-template-columns:1fr}em{grid-column:1}}`,
})
export class SolicitedLab {
  protected readonly N = N;
  protected readonly t = signal(N[0][1]);
  private readonly p = computed(() => parse6(this.t()));
  protected readonly err = computed(() => { const p = this.p(); return 'e' in p ? p.e : ''; });
  protected readonly r = computed(() => { const p = this.p(); return 'h' in p ? asks(p.h) : null; });
  protected readonly rows = computed(() => { const p = this.p(), g = this.r()?.tail; return N.map(([n, a]) => { const h = (parse6(a) as { h: string[] }).h, me = 'h' in p && h.join() === p.h.join(), up = asks(h).tail === g; return { n, a, s: me ? 'me' : up ? 'up' : '', x: me ? 'Es su dirección: contesta con su MAC' : up ? 'Su tarjeta la deja pasar; el sistema la lee y la descarta' : 'Su tarjeta la ignora' }; }); });
  protected readonly msg = computed(() => { const up = this.rows().filter(x => x.s).length, me = this.rows().some(x => x.s === 'me'); return !me ? 'Nadie contesta: ningún equipo tiene esa dirección. Con este mismo silencio, un equipo nuevo comprueba que la suya está libre.' : up > 1 ? 'Dos equipos terminan igual y comparten el grupo. Es raro, y no causa ningún error: el que no es, la descarta.' : 'Los demás ni se enteran. En IPv4, ARP habría interrumpido a los cinco.'; });
}
