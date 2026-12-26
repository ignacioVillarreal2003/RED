import { Component, computed, signal } from '@angular/core';

/** Alcance según el estándar, en metros. */
const R = [
  { n: '1000BASE-T', m: 'UTP Cat 5e', g: 1, d: 100 }, { n: '1000BASE-SX', m: 'Multimodo OM1', g: 1, d: 275 }, { n: '1000BASE-SX', m: 'Multimodo OM2 a OM4', g: 1, d: 550 }, { n: '1000BASE-LX', m: 'Monomodo', g: 1, d: 5000 }, { n: '1000BASE-LX10', m: 'Monomodo', g: 1, d: 10000 },
  { n: '10GBASE-T', m: 'Cat 6A', g: 10, d: 100 }, { n: '10GBASE-SR', m: 'Multimodo OM1', g: 10, d: 33 }, { n: '10GBASE-SR', m: 'Multimodo OM3', g: 10, d: 300 }, { n: '10GBASE-SR', m: 'Multimodo OM4', g: 10, d: 400 }, { n: '10GBASE-LR', m: 'Monomodo', g: 10, d: 10000 }, { n: '10GBASE-ER', m: 'Monomodo', g: 10, d: 40000 },
];
const LO = 20, HI = 60000, pos = (d: number) => (100 * Math.log(d / LO)) / Math.log(HI / LO), say = (d: number) => (d < 1000 ? `${d} m` : `${(d / 1000).toLocaleString('es', { maximumFractionDigits: 1 }).replace(',', '.')} km`);
/** Qué combinación de cable y estándar alcanza una distancia. */
@Component({
  selector: 'lab-reach',
  template: `<div class="lab"><div class="two"><label class="field"><span>Distancia <output>{{ say(d()) }}</output></span><input type="range" min="0" max="100" [value]="k()" (input)="k.set(+$any($event.target).value)"></label>
      <div class="row" role="group" aria-label="Velocidad">@for (g of [1, 10]; track g) { <button class="btn" type="button" [attr.aria-pressed]="v() === g" (click)="v.set(g)">{{ g }} Gbps</button> }</div></div>
    <ul>@for (r of rows(); track r.n + r.m) { <li [class.ok]="r.ok"><p><b class="num">{{ r.n }}</b> {{ r.m }}</p><div><i [style.width.%]="r.w"></i><s [style.left.%]="at()"></s></div><p class="num">{{ say(r.d) }}</p></li> }</ul>
    <p class="say" aria-live="polite">{{ msg() }}</p></div>`,
  styles: `.two{align-items:end}ul{list-style:none;padding:0!important;margin:1.2rem 0!important;display:grid;gap:.6rem}li{margin:0!important;padding:0!important;display:grid;grid-template-columns:16.5rem 1fr 4.5rem;gap:1rem;align-items:center;color:var(--ink-2)}li p{line-height:1.3}li div{position:relative;height:22px;background:var(--bg);border-radius:5px;overflow:hidden}i{display:block;height:100%;background:var(--line);transition:background .2s}li.ok{color:var(--ink)}.ok i{background:var(--acc)}s{position:absolute;top:0;bottom:0;width:3px;margin-left:-1.5px;background:var(--p2)}@media(max-width:680px){li{grid-template-columns:1fr auto;gap:.2rem .8rem}li div{grid-column:1/-1;grid-row:2}}`,
})
export class ReachLab {
  protected readonly say = say;
  protected readonly k = signal(32);
  protected readonly v = signal(10);
  protected readonly d = computed(() => { const x = LO * (HI / LO) ** (this.k() / 100), u = 10 ** Math.floor(Math.log10(x) - 1); return Math.round(x / u) * u; });
  protected readonly at = computed(() => Math.min(99.5, pos(this.d())));
  protected readonly rows = computed(() => R.filter(r => r.g === this.v()).map(r => ({ ...r, w: pos(r.d), ok: r.d >= this.d() })));
  protected readonly msg = computed(() => {
    const ok = this.rows().filter(r => r.ok);
    if (!ok.length) return 'Ninguna de estas opciones llega en un solo tramo. Los proveedores usan emisores más potentes y amplificadores en el camino.';
    if (ok.some(r => r.d === 100)) return 'El cobre alcanza. Es lo más barato, salvo que haya mucha interferencia o que se unan dos edificios.';
    return ok.some(r => r.m.startsWith('Multi')) ? 'El cobre queda descartado y la multimodo alcanza. Conviene comparar con la monomodo: su cable cuesta parecido y deja lugar para crecer.' : 'Solo la monomodo llega. En la multimodo los pulsos se habrían mezclado mucho antes.';
  });
}
