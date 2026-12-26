import { Component, computed, signal } from '@angular/core';
import { parse6 } from '../core/ipv6';
import { asks } from './solicited-lab';

type F = [name: string, value: string, why: string];
const MY = { ip: '2001:db8:50:11::21', mac: '5c:60:ba:10:00:21' };
const T = [{ n: 'PC2', ip: '2001:db8:50:11::22', mac: 'a4:bb:6d:20:00:22', r: false }, { n: 'Impresora', ip: '2001:db8:50:11::30', mac: '00:17:c8:2a:00:30', r: false }, { n: 'R1', ip: 'fe80::1', mac: '70:79:b3:92:36:40', r: true }];
/** Campos de la solicitud (`na` falso) o del anuncio de vecino, capa por capa. */
export function msg(k: number, na: boolean): { l: string; f: F[] }[] {
  const t = T[k], g = asks((parse6(t.ip) as { h: string[] }).h);
  if (!na) return [
    { l: 'Ethernet', f: [['Destino', g.mac, `Multidifusión. Termina como la dirección buscada: ${g.tail}. Así la tarjeta de cada equipo decide sola.`], ['Origen', MY.mac, 'La MAC de PC1.'], ['Tipo', '86dd', 'Adentro hay un paquete IPv6. En ARP sería 0806, porque ARP no usa IP.']] },
    { l: 'IPv6', f: [['Origen', MY.ip, 'La dirección de PC1.'], ['Destino', g.group, 'El grupo de nodo solicitado. No es la dirección buscada: esa va más adentro.'], ['Límite de saltos', '255', 'Un router lo bajaría a 254. Si llega con 255, quien lo envió está en este mismo enlace. Con otro valor, se descarta.']] },
    { l: 'ICMPv6', f: [['Tipo', '135', 'Solicitud de vecino.'], ['Dirección buscada', t.ip, 'La pregunta en sí: «¿Quién tiene esta dirección?».'], ['MAC de quien pregunta', MY.mac, 'Va incluida para que el otro pueda contestar sin tener que preguntar a su vez.']] },
  ];
  return [
    { l: 'Ethernet', f: [['Destino', MY.mac, 'Unidifusión: va directamente a PC1. El resto de la red no la recibe.'], ['Origen', t.mac, `La MAC de ${t.n}.`], ['Tipo', '86dd', 'Un paquete IPv6.']] },
    { l: 'IPv6', f: [['Origen', t.ip, `La dirección de ${t.n}.`], ['Destino', MY.ip, 'La de PC1, que venía como origen de la pregunta.'], ['Límite de saltos', '255', 'La misma comprobación: prueba que la respuesta nació en este enlace.']] },
    { l: 'ICMPv6', f: [['Tipo', '136', 'Anuncio de vecino.'], ['Dirección anunciada', t.ip, 'La misma por la que se preguntó.'], ['MAC de esa dirección', t.mac, 'El dato que faltaba.'], ['Indicadores', t.r ? 'R S O' : 'S O', (t.r ? 'R: soy un router. ' : '') + 'S: contesto a una pregunta. O: si tenías otra MAC anotada, reemplázala.']] },
  ];
}
/** La pregunta y la respuesta por dentro. */
@Component({
  selector: 'lab-ns-na',
  template: `<div class="lab"><p class="h">PC1 busca la MAC de</p><div class="row" role="group" aria-label="Vecino buscado">@for (t of T; track t.n; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="k() === i" (click)="k.set(i)">{{ t.n }}</button> }</div>
    <div class="row t" role="group" aria-label="Mensaje"><button class="btn" type="button" [attr.aria-pressed]="!na()" (click)="na.set(false)">La pregunta (NS)</button><button class="btn" type="button" [attr.aria-pressed]="na()" (click)="na.set(true)">La respuesta (NA)</button></div>
    @for (l of m(); track l.l; let a = $index) { <section [class]="'l' + a"><h4>{{ l.l }}</h4><div class="f">@for (f of l.f; track f[0]; let b = $index) { <button type="button" [attr.aria-pressed]="s() === a + '-' + b" (click)="s.set(a + '-' + b)"><span>{{ f[0] }}</span><b class="num">{{ f[1] }}</b></button> }</div></section> }
    <p class="say" aria-live="polite">@if (cur(); as c) { <strong>{{ c[0] }}.</strong> {{ c[2] }} } @else { Toca un campo para saber qué hace ahí. }</p></div>`,
  styles: `.h{font-weight:600;margin:0 0 .5rem!important}.t{margin:.7rem 0 1.1rem}section{border-left:4px solid var(--p1);padding:.1rem 0 .1rem .9rem;margin-bottom:.8rem}.l1{border-color:var(--p2)}.l2{border-color:var(--p3)}h4{margin:0 0 .4rem!important;font-size:1rem}.f{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:.45rem}.f button{font:inherit;color:inherit;text-align:left;border:1px solid var(--line);border-radius:9px;background:var(--bg);padding:.5rem .75rem;cursor:pointer;display:grid;align-content:start}.f button:hover,.f button[aria-pressed=true]{border-color:var(--acc)}.f button[aria-pressed=true]{box-shadow:inset 0 0 0 1px var(--acc)}.f span{font-size:.9rem;color:var(--ink-2)}.f b{overflow-wrap:anywhere;font-size:.97rem}.say{min-height:6rem}`,
})
export class NsNaLab {
  protected readonly T = T; protected readonly k = signal(0); protected readonly na = signal(false); protected readonly s = signal('');
  protected readonly m = computed(() => msg(this.k(), this.na()));
  protected readonly cur = computed(() => { const [a, b] = this.s().split('-'); return this.s() ? this.m()[+a].f[+b] ?? null : null; });
}
