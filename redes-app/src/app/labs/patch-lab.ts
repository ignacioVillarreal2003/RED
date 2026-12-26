import { Component, computed, signal } from '@angular/core';

type Fib = 'mono' | 'multi';
interface Case { q: string; a: string; b: string; f: Fib; why: string }
const K: Case[] = [
  { q: 'Un switch con un módulo 10GBASE-LR se conecta a un panel con tomas SC azules. El cable que sale del panel es monomodo.', a: 'LC', b: 'SC', f: 'mono', why: 'Los módulos SFP usan LC y el panel es SC. LR trabaja con láser de 1310 nm sobre monomodo, así que el cable es amarillo.' },
  { q: 'Dos switches del mismo centro de datos, con módulos 10GBASE-SR, a 12 metros uno del otro.', a: 'LC', b: 'LC', f: 'multi', why: 'SR usa luz de 850 nm sobre multimodo. Los dos extremos son módulos SFP, con LC.' },
  { q: 'Un switch nuevo con un módulo 1000BASE-SX debe usar un troncal multimodo de 1998, que termina en un panel con conectores redondos de bayoneta.', a: 'LC', b: 'ST', f: 'multi', why: 'El conector redondo que se gira es el ST. La fibra instalada es multimodo, y el cable de conexión debe ser del mismo tipo.' },
  { q: 'Un equipo de proveedor con un puerto SC recibe la fibra monomodo de la calle en una caja con acoples ST.', a: 'SC', b: 'ST', f: 'mono', why: 'El cable copia lo que hay en cada punta, y la fibra continúa siendo monomodo en todo el camino.' },
];
const O = ['ST', 'SC', 'LC'];
/** Elección de un cable de conexión de fibra para una situación concreta. */
@Component({
  selector: 'lab-patch',
  template: `<div class="lab"><p class="q"><b class="num">{{ i() + 1 }} de {{ K.length }}</b> {{ c().q }}</p>
    <svg viewBox="0 0 640 90" role="img" [attr.aria-label]="'Cable ' + a() + ' a ' + b()"><path [style.stroke]="f() === 'mono' ? '#e0b400' : '#1fa7a0'" d="M96 45C200 45 210 14 320 14S440 76 544 45" /><rect x="6" y="22" width="90" height="46" rx="8" /><rect x="544" y="22" width="90" height="46" rx="8" /><text x="51" y="51" text-anchor="middle">{{ a() }}</text><text x="589" y="51" text-anchor="middle">{{ b() }}</text></svg>
    <div class="ct"><label class="field"><span>Primer extremo</span><select (change)="pick(a, $event)">@for (o of O; track o) { <option [selected]="o === a()">{{ o }}</option> }</select></label>
      <label class="field"><span>Fibra</span><select (change)="pick(f, $event)"><option value="multi" [selected]="f() === 'multi'">Multimodo</option><option value="mono" [selected]="f() === 'mono'">Monomodo</option></select></label>
      <label class="field"><span>Segundo extremo</span><select (change)="pick(b, $event)">@for (o of O; track o) { <option [selected]="o === b()">{{ o }}</option> }</select></label></div>
    <div class="row"><button class="btn pri" type="button" (click)="seen.set(true)">Comprobar</button><button class="btn" type="button" (click)="next()">Otra situación</button></div>
    <p class="say" aria-live="polite">@if (seen()) { <strong [class]="ok() ? 'ok' : 'bad'">{{ ok() ? 'Correcto.' : 'Todavía no.' }}</strong> {{ ok() ? c().why : hint() }} } @else { Elige los dos conectores y el tipo de fibra. }</p></div>`,
  styles: `.say .bad{color:var(--bad)}.say .ok{color:var(--ok)}.q{line-height:1.5}.q b{display:block;color:var(--acc);font-size:.93rem}svg{display:block;width:100%;height:auto;margin:.8rem 0}path{fill:none;stroke-width:9;stroke-linecap:round}rect{fill:var(--bg);stroke:var(--ink);stroke-width:2.5}svg text{font:650 18px var(--mono)}.ct{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.8rem;margin-bottom:1rem}@media(max-width:680px){svg text{font-size:26px}.ct{gap:.5rem}}`,
})
export class PatchLab {
  protected readonly K = K;
  protected readonly O = O;
  protected readonly i = signal(0);
  protected readonly a = signal('LC');
  protected readonly b = signal('LC');
  protected readonly f = signal<string>('multi');
  protected readonly seen = signal(false);
  protected readonly c = computed(() => K[this.i()]);
  protected readonly ok = computed(() => this.a() === this.c().a && this.b() === this.c().b && this.f() === this.c().f);
  protected readonly hint = computed(() => this.f() !== this.c().f ? 'Revisa el tipo de fibra: debe coincidir con el módulo y con el cable instalado.' : 'La fibra es la correcta. Revisa los conectores: el primero corresponde al equipo que se nombra antes.');
  protected pick(s: { set(v: string): void }, e: Event) { s.set((e.target as HTMLSelectElement).value); this.seen.set(false); }
  protected next() { this.i.update(i => (i + 1) % K.length); this.seen.set(false); }
}
