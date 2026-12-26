import { Component, computed, signal } from '@angular/core';

/** Tramas que llegan a PC2. `at`: dónde se detiene (0 tarjeta, 1 IPv6 o ARP, 2 ICMPv6); 3, si la acepta. */
export const FR: { n: string; mac: string; ip: string; t: string; at: 0 | 1 | 2 | 3; x: string }[] = [
  { n: 'Pregunta por PC2', mac: '33:33:ff:00:00:22', ip: 'ff02::1:ff00:22', t: '2001:db8:50:11::22', at: 3, x: 'Pasa los tres filtros. PC2 contesta con su MAC y, de paso, anota la de quien preguntó.' },
  { n: 'Pregunta por la impresora', mac: '33:33:ff:00:00:30', ip: 'ff02::1:ff00:30', t: '2001:db8:50:11::30', at: 0, x: 'La tarjeta no escucha esa dirección y descarta la trama. El procesador de PC2 no se entera de que existió.' },
  { n: 'Pregunta por otro que termina igual', mac: '33:33:ff:00:00:22', ip: 'ff02::1:ff00:22', t: '2001:db8:50:11:9c1e:70ff:fe00:22', at: 2, x: 'Los últimos 24 bits coinciden, así que comparte el grupo con PC2. El sistema lee la dirección completa y descarta el mensaje. Es raro.' },
  { n: 'Anuncio de R1 para todos', mac: '33:33:00:00:00:01', ip: 'ff02::1', t: 'Prefijo 2001:db8:50:11::/64', at: 3, x: 'Todos los nodos escuchan ff02::1. Aquí corresponde que lo lean todos.' },
  { n: 'ARP de IPv4 por la impresora', mac: 'ff:ff:ff:ff:ff:ff', ip: 'No lleva IP', t: '10.50.11.30', at: 1, x: 'La difusión pasa por cualquier tarjeta. El sistema tiene que abrirla para descubrir que no era para él. Le ocurre a cada equipo de la red.' },
];
const NAME = ['La tarjeta mira la MAC', 'El sistema mira el destino', 'ICMPv6 mira el contenido'];
/** Dónde se detiene cada trama. */
@Component({
  selector: 'lab-nic-filter',
  template: `<div class="lab"><p class="h">Llega a PC2, 2001:db8:50:11::22</p><div class="row" role="group" aria-label="Trama">@for (f of FR; track f.n; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="k() === i" (click)="k.set(i)">{{ f.n }}</button> }</div>
    <ol>@for (g of steps(); track $index) { <li [class]="g.s"><i class="num">{{ $index + 1 }}</i><div><b>{{ g.n }}</b><span class="num">{{ g.v }}</span></div><em>{{ g.r }}</em></li> }</ol>
    <p class="cpu"><b>¿Interrumpió al sistema?</b> {{ f().at === 0 ? 'No' : 'Sí' }}<span>{{ f().at === 0 ? '' : f().at === 3 ? ', con motivo' : ', sin necesidad' }}</span></p>
    <p class="say" aria-live="polite">{{ f().x }}</p></div>`,
  styles: `.h{font-weight:600;margin:0 0 .5rem!important}ol{list-style:none;padding:0!important;margin:1.1rem 0!important;display:grid;gap:.5rem}li{margin:0!important;padding:.7rem .9rem!important;border:2px solid var(--line);border-radius:10px;background:var(--bg);display:grid;grid-template-columns:1.6rem 1fr auto;gap:0 .8rem;align-items:center}li i{font-style:normal;color:var(--ink-2)}li div{display:grid;min-width:0}li span{font-size:.92rem;color:var(--ink-2);overflow-wrap:anywhere}em{font-style:normal;font-weight:600}li.ok{border-color:var(--ok);color:inherit}li.ok em{color:var(--ok)}li.stop{border-color:var(--p2)}li.stop em{color:var(--p2)}li.off{opacity:.55}.say{min-height:6rem}@media(max-width:680px){li{grid-template-columns:1.6rem 1fr}em{grid-column:2}}`,
})
export class NicFilterLab {
  protected readonly FR = FR; protected readonly k = signal(0);
  protected readonly f = computed(() => FR[this.k()]);
  protected readonly steps = computed(() => { const f = this.f(), arp = f.mac.startsWith('ff'); return [f.mac, f.ip, f.t].map((v, i) => { const s = i < f.at ? 'ok' : i === f.at ? 'stop' : 'off'; return { n: arp && i === 1 ? 'El sistema abre el mensaje ARP' : NAME[i], v: arp && i === 1 ? f.t : arp && i === 2 ? 'No se usa en IPv4' : v, s, r: s === 'ok' ? 'Pasa' : s === 'stop' ? 'Descarta' : 'No llega' }; }); });
}
