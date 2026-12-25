import { Component, computed, signal } from '@angular/core';

const M = [
  { n: 'Personas', who: ['Kishori', 'Srinivas'], o: ['Marathi', 'Telugu', 'Hindi', 'Inglés'], on: [[0, 3], [1, 3]] },
  { n: 'Dispositivos', who: ['Navegador', 'Servidor web'], o: ['TLS 1.0', 'TLS 1.1', 'TLS 1.2', 'TLS 1.3'], on: [[2, 3], [0, 1, 2]] },
];
/** Dos partes solo se comunican si comparten al menos una opción. */
@Component({
  selector: 'lab-agree',
  template: `<div class="lab"><div class="row" role="group" aria-label="Quiénes se comunican">@for (m of M; track m.n; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="i === k()" (click)="go(i)">{{ m.n }}</button> }</div>
    <div class="g">
      @for (w of m().who; track w; let s = $index) { <fieldset [style.order]="s * 2"><legend>{{ w }}</legend>@for (o of m().o; track o; let i = $index) { <label class="check" [class.hit]="common().includes(i)"><input type="checkbox" [checked]="on()[s].includes(i)" (change)="flip(s, i)">{{ o }}</label> }</fieldset> }
      <div class="mid" [class.no]="!common().length" aria-hidden="true"><i></i><b>{{ common().length ? m().o[best()] : 'Nada en común' }}</b><i></i></div>
    </div>
    <p class="say" aria-live="polite"><strong [class.bad]="!common().length">{{ common().length ? 'Hay comunicación.' : 'No hay comunicación.' }}</strong> {{ msg() }}</p></div>`,
  styles: `.g{display:grid;grid-template-columns:1fr 1.2fr 1fr;gap:1rem;align-items:center;margin-top:1.2rem}fieldset{border:1.5px solid var(--line);background:var(--bg);border-radius:12px;padding:.4rem 1rem .8rem;margin:0;min-width:0}legend{font-weight:650;padding:0 .4rem}.hit{color:var(--acc);font-weight:650}
    .mid{order:1;display:flex;align-items:center;gap:.6rem;color:var(--acc);text-align:center;line-height:1.25}.mid i{flex:1;border-top:3px solid}.no{color:var(--bad)}.no i{border-top-style:dashed}@media(max-width:680px){.g{grid-template-columns:1fr}.mid i{flex:1}}`,
})
export class AgreeLab {
  protected readonly M = M;
  protected readonly k = signal(0);
  protected readonly m = computed(() => M[this.k()]);
  protected readonly on = signal(M[0].on);
  protected readonly common = computed(() => this.on()[0].filter(i => this.on()[1].includes(i)).sort());
  protected readonly best = computed(() => this.common().at(-1)!);
  protected readonly msg = computed(() => {
    const c = this.common().length, o = this.m().o[this.best()];
    if (this.k()) return !c ? 'La conexión se corta antes de pedir la página. El navegador muestra un error de conexión segura.' : `Usan ${o}${c > 1 ? ', la versión más nueva que ambos admiten' : ', la única que comparten'}.`;
    return !c ? 'Los dos hablan perfectamente, pero ninguno entiende al otro.' : c > 1 ? 'Tienen más de un idioma en común. Les falta acordar cuál usar.' : `Los dos entienden ${o.toLowerCase()}. No importa qué otros idiomas sepa cada uno.`;
  });
  protected go(i: number) { this.k.set(i); this.on.set(M[i].on); }
  protected flip(s: number, i: number) { this.on.update(a => a.map((x, j) => (j !== s ? x : x.includes(i) ? x.filter(y => y !== i) : [...x, i]))); }
}
