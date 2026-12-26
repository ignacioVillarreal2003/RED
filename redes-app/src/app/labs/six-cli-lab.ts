import { Component, computed, signal } from '@angular/core';
import { parse6, zip6 } from '../core/ipv6';

const G = [
  { q: 'Haz que R1 se comporte como un router IPv6.', at: 'R1(config)#', sol: 'ipv6 unicast-routing' },
  { q: 'En Gi0/0/0, asigna la dirección global 2001:db8:50:11::1 con prefijo de 64 bits.', at: 'R1(config-if)#', sol: 'ipv6 address 2001:db8:50:11::1/64' },
  { q: 'En la misma interfaz, fija la dirección de enlace local fe80::1.', at: 'R1(config-if)#', sol: 'ipv6 address fe80::1 link-local' },
  { q: 'Activa la interfaz.', at: 'R1(config-if)#', sol: 'no shutdown' },
];
const norm = (s: string) => { const p = parse6(s); return 'h' in p ? zip6(p.h) : ''; };
const abbr = (w: string, full: string, min: number) => w.length >= min && full.startsWith(w);
/** Qué contestaría IOS a una orden de IPv6, según el objetivo. */
export function judge6(i: number, raw: string): [ok: boolean, head: string, text: string] {
  const s = raw.trim().toLowerCase().replace(/\s+/g, ' '), w = s.split(' ');
  if (!s) return [false, 'Escribe la orden.', 'No hace falta respetar mayúsculas.'];
  if (i === 0) {
    if (abbr(w[0], 'ipv6', 3) && abbr(w[1] ?? '', 'unicast-routing', 2) && w.length === 2) return [true, 'R1 ya enruta IPv6.', 'Desde ahora reenvía paquetes IPv6, se une al grupo ff02::2 y envía anuncios por sus interfaces.'];
    if (w[0] === 'ip') return [false, 'Esa orden es de IPv4.', 'En IPv6 las órdenes empiezan con ipv6. La que buscas activa el enrutamiento de unidifusión.'];
    return [false, '% Invalid input detected at \'^\' marker.', 'Son dos palabras. La segunda junta «unidifusión» y «enrutamiento» en inglés, con un guion.'];
  }
  if (i === 3) {
    if (s === 'no shutdown' || /^no shu?t?$/.test(s)) return [true, 'La interfaz se activa.', 'Igual que en IPv4. Con la interfaz activa, el prefijo entra en la tabla y salen los primeros anuncios.'];
    return [false, s.startsWith('sh') ? 'Eso la apaga.' : '% Invalid input detected at \'^\' marker.', 'Es la misma orden que en IPv4: se niega «shutdown».'];
  }
  if (w[0] === 'ip') return [false, 'Esa orden es de IPv4.', 'Cambia ip por ipv6. El resto de la estructura se parece.'];
  if (!abbr(w[0], 'ipv6', 3) || !abbr(w[1] ?? '', 'address', 2)) return [false, '% Invalid input detected at \'^\' marker.', 'La orden empieza con ipv6 address.'];
  if (!w[2]) return [false, '% Incomplete command.', 'Falta la dirección.'];
  const [a, len] = w[2].split('/'), n = norm(a), ll = /^fe[89ab]/.test(n), k = w[3] ?? '';
  if (!n) return [false, '% Invalid input detected at \'^\' marker.', 'La dirección no está bien escrita.'];
  if (i === 1) {
    if (ll) return [false, 'Es una dirección de enlace local.', 'El objetivo pide la global. Esa va en el próximo paso.'];
    if (len === undefined) return k.startsWith('/') ? [false, '% Invalid input detected at \'^\' marker.', 'No va un espacio antes de la barra: el prefijo se escribe pegado a la dirección.'] : [false, '% Incomplete command.', /^ffff/.test(k) || k.includes('.') ? 'IPv6 no usa máscaras. El tamaño se escribe con una barra, pegado a la dirección.' : 'Falta la longitud del prefijo.'];
    if (n !== '2001:db8:50:11::1') return [false, 'IOS la acepta, y no es la dirección pedida.', `Escribiste ${n}. Compara grupo por grupo.`];
    if (len !== '64') return [false, 'IOS lo acepta, y la red queda mal definida.', 'Con otro prefijo, los equipos no podrán formar su dirección solos: necesitan exactamente 64 bits.'];
    if (k) return [false, '% Invalid input detected at \'^\' marker.', 'Sobra algo al final.'];
    return [true, 'La interfaz tiene su dirección global.', 'Al mismo tiempo, IOS creó una de enlace local a partir de la MAC. En el próximo paso la reemplazas por una fácil de recordar.'];
  }
  if (!ll) return [false, n === '2001:db8:50:11::1' ? 'Esa ya está puesta.' : '% Invalid link-local address', 'Una dirección de enlace local empieza con fe80.'];
  if (len !== undefined) return [false, '% Invalid link-local address', 'Aquí no se escribe el prefijo: en su lugar van las palabras link-local.'];
  if (!abbr(k, 'link-local', 1)) return [false, '% Incomplete command.', 'Falta decir que es de enlace local. IOS no lo da por sentado, aunque empiece con fe80.'];
  if (n !== 'fe80::1') return [false, 'IOS la acepta, y no es la dirección pedida.', `Escribiste ${n}.`];
  return [true, 'La dirección de enlace local quedó fija.', 'Reemplazó a la automática, porque cada interfaz tiene una sola. La global sigue en su lugar.'];
}
/** Escribir las órdenes de IPv6 y ver qué contesta el router. */
@Component({
  selector: 'lab-six-cli',
  template: `<div class="lab"><p class="q"><b class="num">{{ i() + 1 }} de {{ G.length }}</b> {{ G[i()].q }}</p>
    <form (submit)="$event.preventDefault(); sent.set(t())"><label class="num"><span>{{ G[i()].at }}</span><input class="num" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="70" aria-label="Orden para R1" [value]="t()" (input)="t.set($any($event.target).value)"></label><button class="btn pri" type="submit">Enviar</button></form>
    <p class="say" aria-live="polite">@if (sent() === null) { Escribe la orden y pulsa Enviar. } @else { <strong [class]="r()[0] ? 'ok' : 'bad'">{{ r()[1] }}</strong> {{ r()[2] }} }</p>
    <div class="row"><button class="btn" [class.pri]="sent() !== null && r()[0]" type="button" (click)="next()">{{ i() === G.length - 1 ? 'Volver a empezar' : 'Siguiente orden' }}</button><button class="btn" type="button" (click)="t.set(G[i()].sol); sent.set(G[i()].sol)">Ver la orden</button></div></div>`,
  styles: `.q{font-weight:600;line-height:1.45;min-height:4.500rem}.q b{display:block;color:var(--acc);font-size:.93rem}form{display:flex;gap:.6rem;margin:1rem 0}label{flex:1;min-width:0;display:flex;align-items:center;gap:.6rem;background:var(--bg);border:1px solid var(--line);border-radius:9px;padding:0 .8rem}label:focus-within{border-color:var(--acc)}label span{color:var(--ink-2);white-space:nowrap}input{flex:1;min-width:0;border:0!important;background:none!important;outline:0;padding:.65rem 0!important}.say{min-height:6rem}.say .ok{color:var(--ok)}.say .bad{color:var(--bad)}@media(max-width:680px){form,label{flex-direction:column;align-items:stretch;gap:.2rem}form{gap:.6rem}label{padding-top:.5rem}}`,
})
export class SixCliLab {
  protected readonly G = G;
  protected readonly i = signal(0); protected readonly t = signal(''); protected readonly sent = signal<string | null>(null);
  protected readonly r = computed(() => judge6(this.i(), this.sent() ?? ''));
  protected next() { this.i.update(i => (i + 1) % G.length); this.t.set(''); this.sent.set(null); }
}
