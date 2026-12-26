import { Component, computed, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LESSONS } from '../../data/curriculum';
import { Practice, verify } from '../labs/kit';
import { explain } from '../labs/say';
import { Session, progress, setProgress } from './session';

/** Guía de una práctica: consigna, comprobación automática, pistas y, al final, la solución. */
@Component({
  selector: 'sim-guide', imports: [RouterLink],
  template: `@if (p(); as p) {
    <p class="lv">Nivel {{ p.level }}, unos {{ p.min }} minutos@if (st().done) { <b class="ok"> · Completada</b> }</p>
    <h2>{{ p.title }}</h2>
    <h3>Objetivo</h3><p>{{ p.goal }}</p>
    <h3>Situación</h3>@for (x of paras(p.story); track $index) { <p>{{ x }}</p> }
    <h3>Consignas</h3>
    <ol class="tasks">@for (t of p.tasks; track $index; let i = $index) {
      <li [class.done]="st().ok[i]"><span class="mk" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3.500 8.500l3 3 6-7" /></svg></span><div>
        <p>{{ t.text }}<span class="sr">{{ st().ok[i] ? ' Cumplida.' : ' Pendiente.' }}</span></p>
        @if (why()[i] && !st().ok[i]) { <p class="bad">{{ why()[i] }}</p> }
        @for (h of t.hints.slice(0, st().hints[i] ?? 0); track $index) { <p class="hint">{{ h }}</p> }
        @if (!st().ok[i] && (st().hints[i] ?? 0) < t.hints.length) { <button class="lk" type="button" (click)="hint(i)">{{ st().hints[i] ? 'Otra pista' : 'Dame una pista' }}</button> }
      </div></li> }</ol>
    <h3>Resultado esperado</h3><p>{{ p.result }}</p>
    <div class="row act"><button class="btn pri" type="button" (click)="check()" [disabled]="busy()">{{ busy() ? 'Probando la red…' : 'Comprobar' }}</button><button class="btn" type="button" (click)="reset.emit()">Reiniciar</button></div>
    <p class="res" role="status" [class.ok]="st().done && ran()">{{ msg() }}</p>
    @if (st().done || st().seen) {
      <h3>Solución</h3>
      @for (s of steps(); track $index) { <h4>{{ s.where }}</h4>@for (x of s.text ?? []; track $index) { <p class="st">{{ x }}</p> } @if (s.code) { <pre>{{ s.code }}</pre> } }
      <h3>Por qué funciona</h3>@for (x of paras(p.why); track $index) { <p>{{ x }}</p> }
      <h3>Errores frecuentes</h3><dl>@for (e of p.errors; track $index) { <dt>{{ e[0] }}</dt><dd>{{ e[1] }}</dd> }</dl>
      @if (next(); as n) { <p><a [routerLink]="['/laboratorio', n.id]">Siguiente práctica: {{ n.title }}</a></p> }
    } @else if (tried()) { <button class="lk" type="button" (click)="reveal()">Ver la solución explicada</button> }
    <h3>Para repasar</h3><ul>@for (l of read(); track l.slug) { <li><a [routerLink]="'/' + l.slug">{{ l.title }}</a></li> }</ul>
  }`,
  styles: `:host{display:block;font-size:.97rem;line-height:1.5}h2{margin:.1rem 0 .6rem;font-size:1.35rem}h3{margin:1.4rem 0 .35rem;font-size:1rem;letter-spacing:0}h4{margin:.8rem 0 .2rem;font:600 .9rem var(--mono)}p{margin:0 0 .6rem}.lv{margin:0;color:var(--ink-2);font-size:.9rem}.ok{color:var(--ok)}.bad{color:var(--bad);font-size:.92rem}
    ol,ul{margin:0;padding-left:1.2rem}.tasks{list-style:none;padding:0}.tasks li{display:flex;gap:.6rem;padding:.55rem 0;border-top:1px solid var(--line)}.tasks li:last-child{border-bottom:1px solid var(--line)}.tasks p{margin:0 0 .25rem}.tasks div{min-width:0}
    .mk{flex:none;width:20px;height:20px;margin-top:.15rem;border:1.500px solid var(--ink-2);border-radius:6px;display:grid;place-items:center}.mk svg{width:14px;fill:none;stroke:var(--bg);stroke-width:2.200;stroke-linecap:round;stroke-linejoin:round;opacity:0}.done .mk{background:var(--ok);border-color:var(--ok)}.done .mk svg{opacity:1}.done p{color:var(--ink-2)}
    .hint{background:var(--soft);border-radius:7px;padding:.45rem .65rem;font-size:.92rem}.lk{border:0;background:none;padding:.1rem 0;color:var(--p1);text-decoration:underline;text-underline-offset:.18em;font-size:.93rem}.act{position:sticky;bottom:-2rem;background:var(--bg);padding:.7rem 0;border-top:1px solid var(--line);margin-top:-1px}.res:empty{display:none}
    pre{font:500 .82rem/1.5 var(--mono);background:var(--soft);border-radius:7px;padding:.6rem .75rem;margin:.2rem 0 .7rem;white-space:pre-wrap;overflow-wrap:anywhere}.st{margin:0 0 .2rem}dt{font-weight:650;margin-top:.5rem}dd{margin:0}a{color:var(--p1)}`,
})
export class Guide {
  readonly s = input.required<Session>();
  readonly p = input.required<Practice>();
  readonly siblings = input<Practice[]>([]);
  readonly reset = output<void>();
  protected readonly st = computed(() => progress()[this.p().id] ?? { ok: [] as boolean[], hints: [] as number[], at: 0, done: false, seen: false });
  protected readonly why = signal<string[]>([]); protected readonly msg = signal(''); protected readonly busy = signal(false); protected readonly ran = signal(false);
  protected readonly tried = computed(() => this.ran() || this.st().ok.length > 0 || this.st().hints.some(x => x > 0));
  protected readonly steps = computed(() => explain(this.p().sol, n => { const l = this.p().topo.dev.split(';').map(x => x.trim().split(/\s+/)).find(x => x[0] === n); return l?.[1] as any; }));
  protected readonly read = computed(() => this.p().read.map(x => LESSONS.find(l => l.slug === x)!).filter(Boolean));
  protected readonly next = computed(() => this.siblings()[this.siblings().findIndex(x => x.id === this.p().id) + 1]);
  protected paras(t: string) { return t.split('\n').filter(Boolean); }
  protected hint(i: number) { const h = [...this.st().hints]; for (let k = 0; k <= i; k++) h[k] ??= 0; h[i]++; setProgress(this.p().id, { hints: h }); }
  protected reveal() { setProgress(this.p().id, { seen: true }); }
  clear() { this.why.set([]); this.msg.set(''); this.ran.set(false); }
  /** Prueba una copia de la red: envía pings, consultas y conexiones de verdad. */
  protected check() {
    this.busy.set(true);
    setTimeout(() => {
      const r = verify(this.s().net, this.p()), ok = r.map(x => x.ok), n = ok.filter(Boolean).length, all = n === ok.length;
      this.why.set(r.map(x => x.why)); setProgress(this.p().id, { ok, done: this.st().done || all });
      this.msg.set(all ? 'Práctica completa. Abajo tienes la explicación.' : `${n} de ${ok.length} consignas cumplidas.`); this.ran.set(true); this.busy.set(false);
    }, 30);
  }
}
