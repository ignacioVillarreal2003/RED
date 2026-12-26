import { Component, computed, signal } from '@angular/core';

export interface At { near: boolean; net: boolean; ip: boolean; ssh: boolean; oob: boolean }
/** Qué caminos de administración sirven, y por qué no los demás. */
export function ways(s: At): { n: string; band: string; ok: boolean; x: string }[] {
  return [
    { n: 'Consola', band: 'Fuera de banda', ok: s.near, x: s.near ? 'Solo necesita el cable. No importa el estado de la red.' : 'Hay que estar al lado del equipo.' },
    { n: 'SSH por la red', band: 'Dentro de banda', ok: s.net && s.ip && s.ssh, x: !s.net ? 'Usa la misma red que está caída.' : !s.ip ? 'El equipo no tiene una dirección a la que conectarse.' : !s.ssh ? 'El equipo no tiene claves ni usuarios para SSH.' : 'Desde cualquier lugar que llegue a su dirección.' },
    { n: 'SSH por el puerto de gestión', band: 'Fuera de banda', ok: s.oob && s.ip && s.ssh, x: !s.oob ? 'Hace falta una red aparte, dedicada a administrar.' : !s.ip ? 'El puerto de gestión también necesita una dirección.' : !s.ssh ? 'También usa SSH, y falta configurarlo.' : 'Va por una red separada de la de los usuarios.' },
  ];
}
const PRE: { n: string; s: At }[] = [
  { n: 'Recién sacado de la caja', s: { near: true, net: true, ip: false, ssh: false, oob: false } }, { n: 'Instalado, a 700 km', s: { near: false, net: true, ip: true, ssh: true, oob: false } },
  { n: 'Un cambio cortó la red', s: { near: false, net: false, ip: true, ssh: true, oob: false } }, { n: 'Igual, con red de gestión', s: { near: false, net: false, ip: true, ssh: true, oob: true } },
];
const K: [keyof At, string][] = [['near', 'Estás al lado, con el cable de consola'], ['net', 'La red de los usuarios funciona'], ['ip', 'El equipo tiene dirección IP'], ['ssh', 'SSH está configurado'], ['oob', 'Hay una red de gestión separada']];
/** Cómo llegar a la terminal de un equipo según la situación. */
@Component({
  selector: 'lab-access-way',
  template: `<div class="lab"><div class="row" role="group" aria-label="Situación">@for (p of PRE; track p.n) { <button class="btn" type="button" [attr.aria-pressed]="same(p.s)" (click)="s.set(p.s)">{{ p.n }}</button> }</div>
    <div class="c">@for (x of K; track x[0]) { <label class="check"><input type="checkbox" [checked]="s()[x[0]]" (change)="flip(x[0])">{{ x[1] }}</label> }</div>
    <ul>@for (w of w(); track w.n) { <li [class.on]="w.ok"><div><b>{{ w.n }}</b><small>{{ w.band }}</small></div><strong [class]="w.ok ? 'ok' : 'bad'">{{ w.ok ? 'Sirve' : 'No' }}</strong><p>{{ w.x }}</p></li> }</ul>
    <p class="say" aria-live="polite">{{ msg() }}</p></div>`,
  styles: `.c{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:0 1rem;margin:.9rem 0}ul{list-style:none;padding:0!important;margin:0!important;display:grid;gap:.45rem}li{margin:0!important;padding:.65rem .9rem!important;display:grid;grid-template-columns:15rem 4rem 1fr;gap:.2rem 1rem;align-items:center;border:2px solid var(--line);border-radius:10px;background:var(--bg)}li.on{border-color:var(--ok)}small{display:block;font-size:.9rem;color:var(--ink-2)}.ok{color:var(--ok)}.bad{color:var(--bad)}.say{min-height:4.6rem}@media(max-width:760px){li{grid-template-columns:1fr auto}li p{grid-column:1/-1}}`,
})
export class AccessWayLab {
  protected readonly PRE = PRE; protected readonly K = K; protected readonly s = signal<At>(PRE[0].s);
  protected readonly w = computed(() => ways(this.s()));
  protected same(p: At) { return K.every(([k]) => p[k] === this.s()[k]); }
  protected flip(k: keyof At) { this.s.update(s => ({ ...s, [k]: !s[k] })); }
  protected readonly msg = computed(() => { const n = this.w().filter(x => x.ok).length; return !n ? 'No hay cómo entrar. Alguien tendrá que viajar.' : n === 1 ? 'Hay un solo camino. Si falla, no queda ninguno.' : `Hay ${n} caminos. Si uno falla, queda otro.`; });
}
