import { Component, computed, input, linkedSignal, output } from '@angular/core';
import { Item, KIND, accepts, shuffle } from '../core/exercise';
import { Code } from './bits';
import { NetMap } from './net-map';
import { Rich } from './rich';

let uid = 0;
/** Un ejercicio con corrección. Al fallar se puede reintentar o ver la solución; con `once` hay un solo intento. */
@Component({
  selector: 'app-exercise',
  imports: [Rich, Code, NetMap],
  template: `@let it = item(); @let end = closed();
    <section class="ex" [class.good]="state() === 'ok'" [class.miss]="state() === 'mal' || state() === 'vista'" [attr.aria-label]="'Ejercicio ' + n()">
      <p class="top"><b>{{ n() }}</b><span>{{ KIND[it.k] }}</span>@if (solved()) { <span class="done">Resuelto</span> }</p>
      <p class="q" [id]="id"><app-rich [t]="it.q" /></p>
      @if (it.code; as c) { <app-code [title]="it.codeTitle ?? 'Salida'" [code]="c" lang="consola" /> }
      @if (it.net; as m) { <div class="net"><app-net-map [nodes]="m.nodes" [links]="m.links" [zones]="m.zones ?? []" [height]="m.height ?? 300" [mobileHeight]="m.mobileHeight ?? 560" /></div> }

      @switch (it.k) {
        @case ('opcion') {
          <div class="opts" role="radiogroup" [attr.aria-labelledby]="id">@for (o of opts(); track o.t) { <label [class.yes]="end && o.ok" [class.no]="state() !== 'libre' && !o.ok && sel().includes(o.i)"><input type="radio" [name]="id" [checked]="sel().includes(o.i)" [disabled]="end" (change)="choose([o.i])"><app-rich [t]="o.t" /></label> }</div>
        }
        @case ('varias') {
          <div class="opts" role="group" [attr.aria-labelledby]="id">@for (o of opts(); track o.t) { <label [class.yes]="end && o.ok" [class.no]="end && !o.ok && sel().includes(o.i)"><input type="checkbox" [checked]="sel().includes(o.i)" [disabled]="end" (change)="toggle(o.i)"><app-rich [t]="o.t" /></label> }</div>
        }
        @case ('vf') {
          <div class="row tf" role="group" [attr.aria-labelledby]="id">@for (v of [true, false]; track v) { <button class="btn" type="button" [attr.aria-pressed]="truth() === v" [disabled]="end" (click)="truth.set(v); state.set('libre')">{{ v ? 'Verdadero' : 'Falso' }}</button> }</div>
          @if (truth() !== null) { <p class="sub">¿Por qué?</p>
            <div class="opts" role="radiogroup" aria-label="Justificación">@for (o of opts(); track o.t) { <label [class.yes]="end && o.ok" [class.no]="state() !== 'libre' && !o.ok && sel().includes(o.i)"><input type="radio" [name]="id" [checked]="sel().includes(o.i)" [disabled]="end" (change)="choose([o.i])"><app-rich [t]="o.t" /></label> }</div> }
        }
        @case ('relacionar') {
          <div class="pairs">@for (p of it.pairs; track p[0]; let i = $index) { <label [class.yes]="state() !== 'libre' && sel()[i] === i" [class.no]="state() !== 'libre' && sel()[i] !== i"><app-rich [t]="p[0]" />
            <select [disabled]="end" (change)="put(i, +$any($event.target).value)"><option value="-1" [selected]="sel()[i] === -1">Elige…</option>@for (o of opts(); track o.i) { <option [value]="o.i" [selected]="sel()[i] === o.i">{{ o.t }}</option> }</select></label> }</div>
        }
        @case ('ordenar') {
          <ol class="steps">@for (s of sel(); track s; let i = $index) { <li [class.yes]="state() !== 'libre' && s === i" [class.no]="state() !== 'libre' && s !== i"><span class="num">{{ i + 1 }}</span><app-rich [t]="it.steps[s]" />
            <span class="mv"><button type="button" [disabled]="end || i === 0" (click)="move(i, -1)" [attr.aria-label]="'Subir: ' + it.steps[s]">↑</button><button type="button" [disabled]="end || i === sel().length - 1" (click)="move(i, 1)" [attr.aria-label]="'Bajar: ' + it.steps[s]">↓</button></span></li> }</ol>
        }
        @case ('completar') {
          <form class="fill" (submit)="$event.preventDefault(); check()">@for (f of it.fields; track f.l; let i = $index) { <label class="field" [class.yes]="state() !== 'libre' && right(i)" [class.no]="state() !== 'libre' && !right(i)"><span>{{ f.l }}</span><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" [value]="txt()[i]" [disabled]="end" (input)="write(i, $any($event.target).value)"></label> }<button type="submit" class="sr" tabindex="-1" aria-hidden="true">Comprobar</button></form>
        }
        @case ('abierta') {
          <textarea rows="4" [attr.aria-labelledby]="id" placeholder="Escribe tu respuesta antes de compararla." [value]="txt()[0]" [disabled]="end" (input)="write(0, $any($event.target).value)"></textarea>
        }
      }

      @if (hinted() && it.hint; as h) { <p class="hint"><strong>Pista.</strong>&ngsp;<app-rich [t]="h" /></p> }
      <div class="fb" aria-live="polite">
        @switch (state()) {
          @case ('ok') { <p><strong class="ok">Correcto.</strong>&ngsp;<app-rich [t]="it.why" /></p> }
          @case ('mal') { <p><strong class="bad">Todavía no.</strong>&ngsp;<app-rich [t]="nudge()" /></p> }
          @case ('vista') {
            <p>@if (it.k !== 'abierta') { <strong [class.bad]="once()">{{ once() ? 'Incorrecto.' : 'Solución.' }}</strong> {{ ' ' }}<app-rich [t]="answer()" /> } @else { <strong>Respuesta modelo.</strong> }</p>
            <p><app-rich [t]="it.why" /></p>
            @if (it.k === 'abierta') { <p class="sub">Tu respuesta debería mencionar:</p><ul>@for (x of it.list; track x) { <li><app-rich [t]="x" /></li> }</ul> }
          }
        }
      </div>
      <div class="row act">
        @if (it.k === 'abierta') {
          @if (state() === 'libre') { <button class="btn pri" type="button" (click)="state.set('vista')">Comparar con el modelo</button> }
          @else if (state() === 'vista') { <button class="btn" type="button" (click)="grade(true)">Lo mencioné todo</button><button class="btn" type="button" (click)="again()">Quiero mejorarla</button> }
        } @else if (!end) { <button class="btn pri" type="button" [disabled]="!ready()" (click)="check()">Comprobar</button> }
        @if (it.hint && !end && !hinted()) { <button class="btn" type="button" (click)="hinted.set(true)">Pista</button> }
        @if (state() === 'mal') { <button class="btn" type="button" (click)="state.set('vista')">Ver la solución</button> }
        @if (end && !once() && it.k !== 'abierta') { <button class="btn" type="button" (click)="again()">Hacerlo otra vez</button> }
      </div>
    </section>`,
  styles: `:host{display:block;margin:0 0 1.4rem}
    .ex{border:1px solid var(--line);border-left:4px solid var(--line);border-radius:var(--r);padding:1.1rem 1.25rem 1.2rem}.good{border-left-color:var(--ok)}.miss{border-left-color:var(--bad)}
    p{margin:0!important}.top{display:flex;gap:.7rem;align-items:center;font-size:.93rem;color:var(--ink-2);margin-bottom:.5rem!important}.top b{font-family:var(--mono);color:var(--acc)}.done{margin-left:auto;color:var(--ok);font-weight:600}
    .q{font-weight:600;font-size:1.08rem;line-height:1.5;margin-bottom:1rem!important}.net{background:var(--soft);border-radius:var(--r);margin:0 0 1rem}app-code{margin:0 0 1rem}
    .opts,.pairs{display:grid;gap:.5rem}.opts label,.steps li{display:flex;gap:.7rem;align-items:flex-start;border:1px solid var(--line);border-radius:8px;padding:.6rem .8rem;line-height:1.45}.opts label{cursor:pointer}.opts label:hover{border-color:var(--acc)}.opts label:has(:checked){border-color:var(--acc);background:var(--tint)}
    input[type='radio'],input[type='checkbox']{accent-color:var(--acc);width:18px;height:18px;flex:none;margin:.2rem 0 0}
    .tf{margin-bottom:.4rem}.sub{font-weight:600;margin:.8rem 0 .5rem!important}
    .pairs label{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:.4rem 1rem;align-items:center}.pairs select{min-width:0}
    .steps{list-style:none;padding:0!important;margin:0!important;display:grid;gap:.5rem}.steps li{margin:0;align-items:center}.steps li>app-rich{flex:1}.steps .num{color:var(--acc)}
    .mv{display:flex;gap:.3rem;flex:none}.mv button{border:1px solid var(--line);background:var(--bg);border-radius:6px;width:38px;height:38px}.mv button:hover{border-color:var(--acc)}.mv button:disabled{opacity:.35;cursor:default}
    .fill{position:relative;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:.8rem 1rem}.fill input{font-family:var(--mono)}
    textarea{width:100%;font:inherit;color:inherit;border:1px solid var(--line);background:var(--bg);border-radius:8px;padding:.6rem .8rem;resize:vertical}
    .opts .yes,.steps .yes{border-color:var(--ok)!important;box-shadow:inset 3px 0 var(--ok)}.opts .no,.steps .no{border-color:var(--bad)!important;box-shadow:inset 3px 0 var(--bad)}.pairs .yes select,.fill .yes input{border-color:var(--ok);box-shadow:inset 3px 0 var(--ok)}.pairs .no select,.fill .no input{border-color:var(--bad);box-shadow:inset 3px 0 var(--bad)}
    .hint{background:var(--tint);border-radius:8px;padding:.6rem .9rem;margin-top:.9rem!important}.hint strong{color:var(--acc)}
    .fb:not(:empty){margin-top:.9rem}.fb p+p{margin-top:.5rem!important}.fb ul{margin:0}.act{margin-top:1rem}.act:empty{display:none}
    @media(max-width:680px){.pairs label{grid-template-columns:minmax(0,1fr)}.ex{padding:1rem}}`,
})
export class Exercise {
  readonly item = input.required<Item>();
  readonly n = input<number | string>(1);
  readonly solved = input(false);
  readonly once = input(false);
  /** Se emite con cada corrección. */
  readonly result = output<boolean>();
  protected readonly KIND = KIND;
  protected readonly id = `ex-${uid++}`;

  /** Opciones en orden aleatorio; `i` identifica a cada una sin importar su lugar. */
  protected readonly opts = computed(() => {
    const x = this.item(), ok = x.k === 'opcion' || x.k === 'vf' ? [x.ok] : x.k === 'varias' ? x.ok : x.k === 'relacionar' ? x.pairs.map(p => p[1]) : [];
    const no: string[][] = x.k === 'opcion' || x.k === 'varias' ? x.no as string[][] : x.k === 'vf' ? x.no.map(t => [t]) : [];
    return shuffle([...ok.map(t => ({ t, ok: true, why: '' })), ...no.map(([t, why = '']) => ({ t, ok: false, why }))].map((o, i) => ({ ...o, i })));
  });
  protected readonly state = linkedSignal<Item, 'libre' | 'ok' | 'mal' | 'vista'>({ source: this.item, computation: () => 'libre' });
  protected readonly hinted = linkedSignal<Item, boolean>({ source: this.item, computation: () => false });
  protected readonly truth = linkedSignal<Item, boolean | null>({ source: this.item, computation: () => null });
  protected readonly txt = linkedSignal<Item, string[]>({ source: this.item, computation: x => (x.k === 'completar' ? x.fields.map(() => '') : ['']) });
  protected readonly sel = linkedSignal<Item, number[]>({ source: this.item, computation: start });
  protected readonly closed = computed(() => this.state() === 'ok' || this.state() === 'vista');
  protected readonly ready = computed(() => {
    const x = this.item();
    if (x.k === 'completar') return this.txt().every(t => t.trim());
    if (x.k === 'relacionar') return !this.sel().includes(-1);
    return this.sel().length > 0 && (x.k !== 'vf' || this.truth() !== null);
  });

  protected choose(s: number[]) { this.sel.set(s); this.state.set('libre'); }
  protected toggle(i: number) { this.choose(this.sel().includes(i) ? this.sel().filter(x => x !== i) : [...this.sel(), i]); }
  protected put(i: number, v: number) { this.choose(this.sel().map((x, j) => (j === i ? v : x))); }
  protected move(i: number, d: number) { const a = [...this.sel()]; [a[i], a[i + d]] = [a[i + d], a[i]]; this.choose(a); }
  protected write(i: number, v: string) { this.txt.update(a => a.map((x, j) => (j === i ? v : x))); this.state.set('libre'); }
  protected right(i: number) { const x = this.item(); return x.k === 'completar' && accepts(x.fields[i].a, this.txt()[i]); }

  protected check() {
    if (!this.ready() || this.closed()) return;
    const x = this.item(), s = this.sel();
    this.grade(
      x.k === 'completar' ? x.fields.every((_, i) => this.right(i))
        : x.k === 'relacionar' || x.k === 'ordenar' ? s.every((v, i) => v === i)
          : x.k === 'varias' ? s.length === x.ok.length && s.every(i => i < x.ok.length)
            : s[0] === 0 && (x.k !== 'vf' || this.truth() === x.a));
  }
  protected grade(ok: boolean) { this.state.set(ok ? 'ok' : this.once() ? 'vista' : 'mal'); this.result.emit(ok); }
  protected again() {
    const x = this.item();
    this.state.set('libre');
    if (x.k === 'abierta') return;
    this.truth.set(null); this.sel.set(start(x)); this.txt.update(a => a.map(() => ''));
  }

  /** Qué falló, sin revelar la respuesta. */
  protected readonly nudge = computed(() => {
    const x = this.item(), s = this.sel(), chosen = this.opts().find(o => o.i === s[0]);
    switch (x.k) {
      case 'opcion': return chosen?.why || 'Esa opción no es la correcta. Vuelve a leer el enunciado y prueba con otra.';
      case 'vf': return this.truth() === x.a ? 'Acertaste con el valor, pero esa justificación no lo explica.' : 'Revisa la afirmación: el valor de verdad no es ese.';
      case 'varias': {
        const good = s.filter(i => i < x.ok.length).length, bad = s.length - good, w = this.opts().find(o => !o.ok && o.why && s.includes(o.i));
        return bad ? (w ? `«${w.t}» no corresponde: ${w.why}` : `Hay ${bad === 1 ? 'una opción marcada que no corresponde' : `${bad} opciones marcadas que no corresponden`}.`) : `Vas bien, pero ${x.ok.length - good === 1 ? 'falta una opción' : `faltan ${x.ok.length - good} opciones`}.`;
      }
      case 'relacionar': return `${s.filter((v, i) => v === i).length} de ${s.length} están bien. Las demás aparecen marcadas.`;
      case 'ordenar': return `${s.filter((v, i) => v === i).length} de ${s.length} están en su lugar. Mueve los demás.`;
      case 'completar': return x.fields.length === 1 ? 'Ese valor no es correcto. Revisa el cálculo y el formato.' : 'Revisa los campos marcados. Los demás están bien.';
      default: return '';
    }
  });
  protected readonly answer = computed(() => {
    const x = this.item();
    switch (x.k) {
      case 'opcion': return `${x.ok.replace(/\.$/, '')}.`;
      case 'varias': return `${x.ok.join('; ').replace(/\.$/, '')}.`;
      case 'vf': return `${x.a ? 'Verdadero' : 'Falso'}. ${x.ok}`;
      case 'relacionar': return `${x.pairs.map(p => `${p[0]}: ${p[1]}`).join('; ')}.`;
      case 'ordenar': return x.steps.map((t, i) => `${i + 1}) ${t}`).join('  ');
      case 'completar': return `${x.fields.map(f => `${f.l}: \`${f.a[0]}\``).join('; ')}.`;
      default: return '';
    }
  });
}
function start(x: Item): number[] {
  if (x.k === 'relacionar') return x.pairs.map(() => -1);
  if (x.k !== 'ordenar') return [];
  const a = shuffle(x.steps.map((_, i) => i));
  return a.every((v, i) => v === i) ? a.reverse() : a;
}
