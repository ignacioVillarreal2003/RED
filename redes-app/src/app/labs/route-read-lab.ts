import { Component, computed, signal } from '@angular/core';

type Tok = [text: string, id?: string];
const L: Tok[][] = [
  [['Gateway of last resort is '], ['203.0.113.1', 'gw'], [' to network 0.0.0.0']], [['']],
  [['S*', 'cs*'], ['    '], ['0.0.0.0/0', 'n0'], [' '], ['[1/0]', 'm0'], [' via '], ['203.0.113.1', 'h0']],
  [['      '], ['10.0.0.0/8 is variably subnetted, 8 subnets, 3 masks', 'head']],
  [['C', 'c1'], ['        '], ['10.50.11.0/24', 'n1'], [' is directly connected, '], ['GigabitEthernet0/0/0', 'i1']],
  [['L', 'l1'], ['        '], ['10.50.11.1/32', 'n2'], [' is directly connected, '], ['GigabitEthernet0/0/0', 'i2']],
  [['O', 'o1'], ['        '], ['10.61.0.0/24', 'n3'], [' ['], ['110', 'ad'], ['/'], ['2', 'met'], ['] via '], ['10.69.1.2', 'h3'], [', '], ['00:02:45', 'age'], [', '], ['GigabitEthernet0/0/1', 'i3']],
  [['S', 's1'], ['        '], ['10.62.0.0/24', 'n4'], [' '], ['[1/0]', 'm4'], [' via '], ['10.69.2.2', 'h4']],
  [['C', 'c2'], ['        '], ['10.69.1.0/30', 'n5'], [' is directly connected, '], ['GigabitEthernet0/0/1', 'i5']],
  [['L', 'l2'], ['        '], ['10.69.1.1/32', 'n6'], [' is directly connected, '], ['GigabitEthernet0/0/1', 'i6']],
  [['C', 'c3'], ['        '], ['10.69.2.0/30', 'n7'], [' is directly connected, '], ['GigabitEthernet0/0/2', 'i7']],
  [['L', 'l3'], ['        '], ['10.69.2.1/32', 'n8'], [' is directly connected, '], ['GigabitEthernet0/0/2', 'i8']],
];
const Q: { q: string; a: string[]; why: string }[] = [
  { q: '¿A quién le entrega R1 un paquete para 10.61.0.10? Toca la dirección.', a: ['h3'], why: '10.61.0.10 pertenece a 10.61.0.0/24. El dato después de via es el siguiente salto.' },
  { q: '¿Qué número dice cuánto confía R1 en lo que aprendió por OSPF?', a: ['ad'], why: 'Es la distancia administrativa. En OSPF vale 110 si nadie la cambia. El 2 que sigue es la métrica.' },
  { q: 'Toca la línea que parece una ruta y es solo un título.', a: ['head'], why: 'No tiene letra delante ni dice por dónde salir. Agrupa las subredes de 10.0.0.0/8.' },
  { q: 'Llega un paquete para 8.8.8.8. ¿Qué red de la tabla se usa?', a: ['n0'], why: 'Ninguna otra coincide. Queda 0.0.0.0/0, la ruta predeterminada, marcada con S*.' },
  { q: '¿Cuál es la dirección de R1 en el enlace con la sucursal de Lagos?', a: ['n6'], why: 'Las líneas con L son sus propias direcciones, con prefijo /32. El enlace con Lagos sale por Gi0/0/1.' },
  { q: '¿Qué letra delata que una persona escribió la ruta hacia Kano, 10.62.0.0/24?', a: ['s1'], why: 'S es una ruta estática. Si mañana cambia el camino a Kano, alguien tendrá que corregirla.' },
];
/** Preguntas que se contestan tocando la salida de show ip route. */
@Component({
  selector: 'lab-route-read',
  template: `<div class="lab"><p class="q" aria-live="polite"><b class="num">{{ i() + 1 }} de {{ Q.length }}</b> {{ cur().q }}</p>
    <div class="sc" tabindex="0" role="region" aria-label="Salida de show ip route en R1"><pre>@for (l of L; track $index) {<span class="l">@for (t of l; track $index) {@if (t[1]) {<button type="button" [class.ok]="done() && cur().a.includes(t[1])" [class.no]="!done() && pick() === t[1]" (click)="pick.set(t[1])">{{ t[0] }}</button>} @else {<span>{{ t[0] }}</span>}}</span>}</pre></div>
    <p class="say" aria-live="polite">@if (done()) { <strong class="ok">Correcto.</strong> {{ cur().why }} } @else if (pick()) { <strong class="bad">No es ese dato.</strong> {{ hint() }} } @else { Toca una parte de la salida. }</p>
    <div class="row"><button class="btn" [class.pri]="done()" type="button" (click)="next()">{{ i() === Q.length - 1 ? 'Volver a empezar' : 'Siguiente pregunta' }}</button></div></div>`,
  styles: `.q{font-weight:600;line-height:1.45;min-height:4.500rem}.q b{display:block;color:var(--acc);font-size:.93rem}.sc{overflow-x:auto;background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:.8rem 1rem;margin:.8rem 0}pre{margin:0;font:500 .9rem/1.3 var(--mono);white-space:normal}.l{display:block;white-space:nowrap;min-height:1rem}.l span{white-space:pre}button:not(.btn){font:inherit;color:inherit;background:none;border:0;border-bottom:1px dashed var(--ink-2);border-radius:4px;padding:.3rem .1rem;margin:0;cursor:pointer;white-space:pre}button:not(.btn):hover{background:var(--soft);border-color:var(--acc)}button.ok{background:var(--ok)!important;color:var(--bg)}button.no{background:var(--bad)!important;color:var(--bg)}.say .ok{color:var(--ok)}.say .bad{color:var(--bad)}`,
})
export class RouteReadLab {
  protected readonly L = L; protected readonly Q = Q;
  protected readonly i = signal(0);
  protected readonly pick = signal('');
  protected readonly cur = computed(() => Q[this.i()]);
  protected readonly done = computed(() => this.cur().a.includes(this.pick()));
  protected readonly hint = computed(() => { const p = this.pick(); return /^[clos]/.test(p) ? 'Eso es el origen: cómo se enteró R1 de la ruta.' : p[0] === 'n' ? 'Eso es una red de destino, con su prefijo.' : p === 'met' ? 'Eso es la métrica: el costo del camino.' : p[0] === 'm' ? 'Son la distancia administrativa y la métrica, juntas.' : p[0] === 'i' ? 'Eso es la interfaz de salida.' : p === 'age' ? 'Eso es cuánto hace que la ruta está así en la tabla.' : p === 'head' ? 'Eso es un título que agrupa subredes.' : p === 'ad' ? 'Eso es la distancia administrativa.' : 'Eso es una dirección a la que se le entregan paquetes.'; });
  protected next() { this.i.update(i => (i + 1) % Q.length); this.pick.set(''); }
}
