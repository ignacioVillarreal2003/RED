import { Component, computed, signal } from '@angular/core';
import { ICONS } from '../ui/icons';
import { Player } from '../ui/player';

const X = [65, 195, 325, 455], MAC = ['AA-AA', 'BB-BB', 'CC-CC', 'DD-DD'];
interface Run { a: number; b: number; before: number[]; after: number[]; out: number[] }
/** Las dos decisiones de un switch, paso a paso. El destino 4 es toda la red. */
@Component({
  selector: 'lab-learn',
  imports: [Player],
  template: `<div class="lab"><div class="pick"><div class="row" role="group" aria-label="Origen"><span>Envía</span>@for (i of [0, 1, 2, 3]; track i) { <button class="btn" type="button" [attr.aria-pressed]="a() === i" (click)="from(i)">H{{ i + 1 }}</button> }</div>
      <div class="row" role="group" aria-label="Destino"><span>Para</span>@for (i of [0, 1, 2, 3]; track i) { <button class="btn" type="button" [disabled]="a() === i" [attr.aria-pressed]="b() === i" (click)="b.set(i)">H{{ i + 1 }}</button> }<button class="btn" type="button" [attr.aria-pressed]="b() === 4" (click)="b.set(4)">Todos</button></div>
      <div class="row"><button class="btn pri" type="button" (click)="send()">Enviar la trama</button><button class="btn" type="button" [disabled]="!table().length" (click)="age()">Pasan cinco minutos</button></div></div>
    <div class="v"><svg viewBox="0 0 520 262" role="img" [attr.aria-label]="'Switch con cuatro equipos. ' + msg()[1]"><rect class="dev" [class.think]="at() === 1 || at() === 2" x="20" y="8" width="480" height="50" rx="9" /><text class="big" x="260" y="39" text-anchor="middle">{{ box() }}</text>
        @for (x of X; track x; let i = $index) { <line [class]="ln(i)" [attr.x1]="x" y1="58" [attr.x2]="x" y2="150" /><text class="pt" [attr.x]="x + 8" y="80">Fa0/{{ i + 1 }}</text>
          <g [attr.transform]="'translate(' + x + ' 178)'"><rect [class]="'h ' + st(i)[1]" x="-30" y="-28" width="60" height="56" rx="11" /><path transform="translate(-20 -20)" [attr.d]="pc" /><text class="big" y="48" text-anchor="middle">H{{ i + 1 }}</text><text y="68" text-anchor="middle">{{ st(i)[0] || MAC[i] }}</text></g> }</svg>
      <table class="t"><thead><tr><th>MAC</th><th>Puerto</th></tr></thead><tbody>@for (i of table(); track i) { <tr [class.new]="fresh() === i"><td class="num">{{ MAC[i] }}</td><td>Fa0/{{ i + 1 }}</td></tr> } @empty { <tr><td colspan="2">Vacía</td></tr> }</tbody></table></div>
    @if (run()) { <app-player [total]="4" [(at)]="at" [delay]="3200" /> }
    <p class="say" aria-live="polite"><strong>{{ msg()[0] }}</strong> {{ msg()[1] }}</p></div>`,
  styles: `.pick{display:grid;gap:.7rem}.pick span{width:3.2rem;font-weight:600}.pick .row{gap:.4rem .5rem}.v{display:grid;grid-template-columns:1fr 12rem;gap:1.4rem;align-items:start;margin:1.2rem 0}svg{display:block;width:100%;height:auto}.dev,.h{fill:var(--bg);stroke:var(--ink-2);stroke-width:2}.think{stroke:var(--acc);stroke-width:4}.h.ok{stroke:var(--ok);stroke-width:3.5}.h.no{opacity:.5}path{fill:none;stroke:var(--ink);stroke-width:1.9;stroke-linecap:round}line{stroke:var(--line);stroke-width:4;transition:stroke .25s}.in{stroke:var(--ink-2);stroke-width:7}.out{stroke:var(--acc);stroke-width:7}svg text{font-size:14px}svg .big{font-weight:650;font-size:16px}table{min-height:0}th,td{min-width:0!important}.new td{color:var(--acc);font-weight:700}
    @media(max-width:680px){.v{grid-template-columns:1fr}svg text{font-size:19px}svg .big{font-size:21px}svg .pt{font-size:17px}}`,
})
export class LearnLab {
  protected readonly X = X;
  protected readonly MAC = MAC;
  protected readonly pc = ICONS.pc;
  protected readonly a = signal(0);
  protected readonly b = signal(3);
  protected readonly at = signal(0);
  protected readonly run = signal<Run | null>(null);
  private readonly aged = signal(false);
  protected readonly table = computed(() => { const r = this.run(); return r ? (this.at() ? r.after : r.before) : []; });
  protected readonly fresh = computed(() => { const r = this.run(); return r && this.at() === 1 && !r.before.includes(r.a) ? r.a : -1; });
  protected from(i: number) { this.a.set(i); if (this.b() === i) this.b.set((i + 1) % 4); }
  protected send() {
    const a = this.a(), b = this.b(), before = this.run()?.after ?? [], after = [...new Set([...before, a])].sort();
    this.run.set({ a, b, before, after, out: after.includes(b) ? [b] : [0, 1, 2, 3].filter(i => i !== a) });
    this.aged.set(false);
    this.at.set(0);
  }
  protected age() { this.run.set(null); this.at.set(0); this.aged.set(true); }
  protected ln(i: number) { const r = this.run(); return !r ? '' : i === r.a ? (this.at() < 3 ? 'in' : '') : this.at() === 3 && r.out.includes(i) ? 'out' : ''; }
  protected st(i: number): [string, string] {
    const r = this.run();
    if (!r) return ['', ''];
    if (i === r.a) return [this.at() ? '' : 'Envía', ''];
    if (this.at() < 3 || !r.out.includes(i)) return ['', ''];
    return r.b === 4 || i === r.b ? ['Acepta', 'ok'] : ['Ignora', 'no'];
  }
  protected readonly box = computed(() => { const r = this.run(); return !r ? 'Switch' : ['Switch', `¿Conozco ${MAC[r.a]}?`, `¿Dónde está ${r.b === 4 ? 'FF-FF' : MAC[r.b]}?`, 'Switch'][this.at()]; });
  protected readonly msg = computed<[string, string]>(() => {
    const r = this.run();
    if (!r) return this.aged() ? ['Tabla vacía.', 'Nadie transmitió durante cinco minutos, así que el switch olvidó todo. Tendrá que aprender de nuevo.'] : ['Recién encendido.', 'El switch no sabe nada. Prueba el recorrido del video: H1 envía a H4, H4 contesta a H1 y H1 vuelve a enviar a H4.'];
    const src = MAC[r.a], known = r.before.includes(r.a), p = `Fa0/${r.a + 1}`, all = r.b === 4;
    return ([
      ['Llega la trama.', `Entra por ${p}. Origen: ${src}. Destino: ${all ? 'FF-FF, que significa «todos»' : MAC[r.b]}.`],
      ['Aprender, con el origen.', known ? `${src} ya estaba anotada en ${p}. No hay nada nuevo, solo se renueva su plazo.` : `${src} no estaba en la tabla. El switch la anota junto al puerto por el que entró, ${p}.`],
      ['Buscar, con el destino.', all ? 'Es una difusión. No se busca en la tabla: siempre va para todos.' : r.out.length === 1 ? `${MAC[r.b]} está en la tabla, en Fa0/${r.b + 1}.` : `${MAC[r.b]} no está en la tabla. Es una unidifusión desconocida.`],
      ['Entregar.', all ? 'Sale por todos los puertos menos el de entrada, y todos la aceptan.' : r.out.length === 1 ? `Sale solo por Fa0/${r.b + 1}. Los demás equipos ni se enteran.` : `Sale por todos los puertos menos ${p}. Cada tarjeta compara el destino con su propia MAC, y solo H${r.b + 1} la acepta.`],
    ] as [string, string][])[this.at()];
  });
}
