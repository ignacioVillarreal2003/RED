import { Component, computed, signal } from '@angular/core';

type Tok = [text: string, id?: string];
const g = (n: string, st: string, a: [string, string][]): Tok[][] => [[[n, 'i' + n.at(-1)! + n[0]], ['   '], [st, 's' + st]], ...a.map(([t, id]): Tok[] => [['    '], [t, id]])];
const BRIEF: Tok[][] = [
  ...g('GigabitEthernet0/0/0', '[up/up]', [['FE80::1', 'la'], ['2001:DB8:50:11::1', 'ga']]), ...g('GigabitEthernet0/0/1', '[up/up]', [['FE80::7279:B3FF:FE92:3641', 'lb'], ['2001:DB8:50:100::1', 'gb']]),
  ...g('Serial0/1/0', '[up/up]', [['FE80::7279:B3FF:FE92:3640', 'lc'], ['2001:DB8:50:F1::1', 'gc']]), ...g('Serial0/1/1', '[administratively down/down]', [['unassigned', 'un']]),
];
const r = (c: string, n: string, id: string, v: string): Tok[][] => [[[c, 'c' + c], ['   '], [n, id], [' '], [c === 'S' ? '[1/0]' : '[0/0]', 'm']], [['     via '], [v, 'v' + id]]];
const ROUTE: Tok[][] = [
  ...r('S', '::/0', 'def', 'FE80::2, Serial0/1/0'), ...r('C', '2001:DB8:50:11::/64', 'n1', 'GigabitEthernet0/0/0, directly connected'), ...r('L', '2001:DB8:50:11::1/128', 'l1', 'GigabitEthernet0/0/0, receive'),
  ...r('C', '2001:DB8:50:F1::/64', 'n2', 'Serial0/1/0, directly connected'), ...r('L', '2001:DB8:50:F1::1/128', 'l2', 'Serial0/1/0, receive'), ...r('L', 'FF00::/8', 'mc', 'Null0, receive'),
];
const Q: { r?: boolean; q: string; a: string[]; why: string }[] = [
  { q: '¿Qué dirección le pondrías como puerta de enlace a un equipo de Gi0/0/0? Toca la recomendada.', a: ['la'], why: 'La de enlace local. La global también funciona, pero cambia si la empresa cambia de prefijo.' },
  { q: 'Alguien fijó a mano una de las direcciones de enlace local. ¿Cuál?', a: ['la'], why: 'Es la única sin FF:FE en el medio. Las otras dos salieron de una MAC, con EUI-64.' },
  { q: 'El puerto serie no tiene MAC propia. ¿Qué dirección lo delata?', a: ['lc'], why: 'IOS tomó prestada la MAC de una interfaz Ethernet, la que termina en 3640. No importa que se repita: es otro enlace.' },
  { r: true, q: '¿Qué línea de la tabla es una dirección del propio R1 en la red de la oficina? Toca su red.', a: ['l1'], why: 'El prefijo /128 nombra a una sola dirección, y la L dice que es de R1.' },
  { r: true, q: 'Llega un paquete para 2a03:7e40::25. ¿Qué ruta se usa?', a: ['def', 'vdef'], why: 'Ninguna otra coincide. Queda ::/0, la predeterminada de IPv6.' },
  { r: true, q: 'Esa ruta nombra al vecino y también a la interfaz. ¿Qué parte de la línea obliga a hacerlo?', a: ['vdef'], why: 'El vecino es fe80::2. Podría haber un fe80::2 en cada enlace, así que hay que decir por cuál salir.' },
];
/** Preguntas que se contestan tocando la salida de dos comandos. */
@Component({
  selector: 'lab-six-read',
  template: `<div class="lab"><p class="q" aria-live="polite"><b class="num">{{ i() + 1 }} de {{ Q.length }}</b> {{ cur().q }}</p>
    <p class="cmd num">R1# {{ cur().r ? 'show ipv6 route' : 'show ipv6 interface brief' }}</p>
    <div class="sc" tabindex="0" role="region" aria-label="Salida del comando en R1"><pre>@for (l of lines(); track $index) {<span class="l">@for (t of l; track $index) {@if (t[1]) {<button type="button" [class.ok]="done() && cur().a.includes(t[1])" [class.no]="!done() && pick() === t[1]" (click)="pick.set(t[1])">{{ t[0] }}</button>} @else {<span>{{ t[0] }}</span>}}</span>}</pre></div>
    <p class="say" aria-live="polite">@if (done()) { <strong class="ok">Correcto.</strong> {{ cur().why }} } @else if (pick()) { <strong class="bad">No es ese dato.</strong> {{ hint() }} } @else { Toca una parte de la salida. }</p>
    <div class="row"><button class="btn" [class.pri]="done()" type="button" (click)="next()">{{ i() === Q.length - 1 ? 'Volver a empezar' : 'Siguiente pregunta' }}</button></div></div>`,
  styles: `.q{font-weight:600;line-height:1.45;min-height:4.500rem}.q b{display:block;color:var(--acc);font-size:.93rem}.cmd{color:var(--ink-2);margin-top:.8rem!important}.sc{overflow-x:auto;background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:.8rem 1rem;margin:.4rem 0 .8rem}pre{margin:0;font:500 .9rem/1.3 var(--mono);white-space:normal}.l{display:block;white-space:nowrap}.l span{white-space:pre}button:not(.btn){font:inherit;color:inherit;background:none;border:0;border-bottom:1px dashed var(--ink-2);border-radius:4px;padding:.3rem .1rem;margin:0;cursor:pointer;white-space:pre}button:not(.btn):hover{background:var(--tint);border-color:var(--acc)}button.ok{background:var(--ok)!important;color:var(--bg)}button.no{background:var(--bad)!important;color:var(--bg)}.say .ok{color:var(--ok)}.say .bad{color:var(--bad)}`,
})
export class SixReadLab {
  protected readonly Q = Q;
  protected readonly i = signal(0); protected readonly pick = signal('');
  protected readonly cur = computed(() => Q[this.i()]);
  protected readonly lines = computed(() => this.cur().r ? ROUTE : BRIEF);
  protected readonly done = computed(() => this.cur().a.includes(this.pick()));
  protected readonly hint = computed(() => {
    const p = this.pick();
    if (this.cur().r) return p[0] === 'c' ? 'Eso es el origen de la ruta.' : p === 'm' ? 'Son la distancia administrativa y la métrica.' : p[0] === 'v' ? 'Eso dice por dónde sale, o que se queda en R1.' : p === 'mc' ? 'Es la multidifusión, que R1 no reenvía.' : p === 'def' ? 'Es la ruta predeterminada: su red cubre todo.' : p[0] === 'l' ? 'Es una dirección de R1.' : 'Es una red conectada.';
    return p[0] === 'i' ? 'Eso es el nombre de la interfaz.' : p[0] === 's' ? 'Eso es el estado: capa 1 y capa 2.' : p[0] === 'g' ? 'Esa es una dirección global.' : p === 'un' ? 'Ahí no hay ninguna dirección.' : 'Esa es de enlace local, pero no la que se pide.';
  });
  protected next() { this.i.update(i => (i + 1) % Q.length); this.pick.set(''); }
}
