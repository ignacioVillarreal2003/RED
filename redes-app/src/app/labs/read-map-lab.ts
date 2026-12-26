import { Component, computed, signal } from '@angular/core';
import { ICONS } from '../ui/icons';
import { NETS, SPOTS, WIRES } from './two-maps-lab';

/** Puertos de R1: nombre, posición y dirección. */
const P: { id: string; x: number; y: number; ip: string }[] = [
  { id: 'G0/0/0', x: 286, y: 140, ip: 'la del proveedor' }, { id: 'G0/2/0', x: 268, y: 195, ip: '10.50.10.1' }, { id: 'G0/0/1', x: 286, y: 276, ip: '10.50.11.1' }, { id: 'G0/2/1', x: 382, y: 146, ip: '10.50.100.1' }, { id: 'G0/1/0', x: 380, y: 194, ip: '10.50.101.1' }, { id: 'G0/1/1', x: 382, y: 274, ip: '10.50.102.1' },
];
const Q: { q: string; a: string; why: string }[] = [
  { q: '¿Qué puerto de R1 es la puerta de enlace del servidor de correo?', a: 'G0/2/0', why: 'El correo está en 10.50.10.0/24, la red de S1. R1 toca esa red por G0/2/0.' },
  { q: 'La portátil del aula 2 no llega a ningún lado, y las otras dos sí. ¿Qué switch miras primero?', a: 's4', why: 'S4 es el único equipo que usa solo el aula 2. R1 lo comparten todas, y funciona.' },
  { q: 'Hay que bloquear lo que entra desde Internet. ¿En qué puerto de R1 se aplica la regla?', a: 'G0/0/0', why: 'Todo lo que llega de afuera entra por ahí, antes de repartirse a las cinco redes.' },
  { q: 'La PC de TI imprime. ¿Cuál es el único equipo intermediario por el que pasa la trama?', a: 's2', why: 'PC e impresora comparten la red 10.50.11.0/24. El switch alcanza, y R1 no interviene.' },
  { q: 'Una trama sale de R1 hacia el aula 3. ¿Por qué puerto?', a: 'G0/1/1', why: 'El aula 3 está en 10.50.102.0/24, y R1 se une a esa red por G0/1/1.' },
];
/** Preguntas que se contestan tocando el diagrama lógico. */
@Component({
  selector: 'lab-read-map',
  template: `<div class="lab"><p class="q" aria-live="polite"><b class="num">{{ i() + 1 }} de {{ Q.length }}</b> {{ cur().q }}</p>
    <div class="sc" tabindex="0" role="region" aria-label="Diagrama lógico"><svg viewBox="0 0 640 500">
      @for (z of N; track z.n) { <rect class="z" [attr.x]="z.r[0]" [attr.y]="z.r[1]" [attr.width]="z.r[2]" [attr.height]="z.r[3]" rx="26" /><text class="zt" [attr.x]="z.r[0] + 16" [attr.y]="z.r[1] + (z.n.startsWith('10.50.11.') ? 182 : 20)">{{ z.n }}</text> }
      @for (w of W; track $index) { <line [attr.x1]="w[0][0]" [attr.y1]="w[0][1]" [attr.x2]="w[1][0]" [attr.y2]="w[1][1]" /> }
      @for (s of S; track s.id) { <g class="d" role="button" tabindex="0" [class.ok]="done() && s.id === cur().a" [class.no]="s.id === pick() && !done()" [attr.aria-label]="s.n" [attr.transform]="'translate(' + s.l[0] + ' ' + s.l[1] + ')'" (click)="pick.set(s.id)" (keydown.enter)="pick.set(s.id)" (keydown.space)="pick.set(s.id); $event.preventDefault()"><rect x="-21" y="-21" width="42" height="42" rx="10" /><path transform="translate(-14 -14) scale(.7)" [attr.d]="I[s.icon]" /><text y="36" text-anchor="middle">{{ s.n }}</text></g> }
      @for (p of P; track p.id) { <g class="d t" role="button" tabindex="0" [class.ok]="done() && p.id === cur().a" [class.no]="p.id === pick() && !done()" [attr.aria-label]="'Puerto ' + p.id + ' de R1'" [attr.transform]="'translate(' + p.x + ' ' + p.y + ')'" (click)="pick.set(p.id)" (keydown.enter)="pick.set(p.id)" (keydown.space)="pick.set(p.id); $event.preventDefault()"><rect x="-27" y="-12" width="54" height="24" rx="6" /><text y="4.500" text-anchor="middle">{{ p.id }}</text></g> }</svg></div>
    <p class="say" aria-live="polite">@if (done()) { <strong class="ok">Correcto.</strong> {{ cur().why }} } @else if (pick()) { <strong class="bad">No es {{ name() }}.</strong> {{ port() ? 'Ese puerto lleva a otra red. Ubica primero en qué recuadro está el equipo.' : 'Sigue con el dedo el camino de la trama y vuelve a leer la pregunta.' }} } @else { Toca un equipo o un puerto del diagrama. }</p>
    <div class="row"><button class="btn" [class.pri]="done()" type="button" (click)="next()">{{ i() === Q.length - 1 ? 'Volver a empezar' : 'Siguiente pregunta' }}</button></div></div>`,
  styles: `.say .ok{color:var(--ok)}.say .bad{color:var(--bad)}.q{font-weight:600;line-height:1.45}.q b{display:block;color:var(--acc);font-size:.93rem}.sc{overflow-x:auto;margin:1rem 0}svg{display:block;width:100%;height:auto}.z{fill:color-mix(in oklab,var(--p1) 10%,transparent);stroke:var(--p1)}svg text{font-size:13px;font-weight:600}.zt{fill:var(--ink-2)}line{stroke:var(--ink-2);stroke-width:2;opacity:.7}
    .d{cursor:pointer;outline:none}.d rect{fill:var(--bg);stroke:var(--line);stroke-width:1.5}.d path{fill:none;stroke:var(--ink);stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}.t rect{stroke:var(--p1)}.t text{font-family:var(--mono)}.d:hover rect,.d:focus-visible rect{stroke:var(--acc);stroke-width:3}.d.ok rect{stroke:var(--ok);stroke-width:4}.d.no rect{stroke:var(--bad);stroke-width:4}@media(max-width:680px){svg{min-width:600px}}`,
})
export class ReadMapLab {
  protected readonly I = ICONS;
  protected readonly S = SPOTS;
  protected readonly N = NETS;
  protected readonly P = P;
  protected readonly Q = Q;
  protected readonly W = WIRES.map(w => w.map(id => SPOTS.find(s => s.id === id)!.l));
  protected readonly i = signal(0);
  protected readonly pick = signal('');
  protected readonly cur = computed(() => Q[this.i()]);
  protected readonly done = computed(() => this.pick() === this.cur().a);
  protected readonly port = computed(() => P.some(p => p.id === this.pick()));
  protected readonly name = computed(() => SPOTS.find(s => s.id === this.pick())?.n ?? this.pick());
  protected next() { this.i.update(i => (i + 1) % Q.length); this.pick.set(''); }
}
