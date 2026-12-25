import { Component, computed, signal } from '@angular/core';

const M = [5, 30, 80, 300, 2000, 20000], V = ['100 Mbps', '1 Gbps', '10 Gbps', '100 Gbps'];
const E = ['Oficina', 'Taller con motores', 'Entre edificios', 'Equipo que se mueve'];
/** 0: sirve; 1: con condiciones; 2: no sirve. */
type R = [0 | 1 | 2, string];
const worst = (r: R[]): R => { const s = Math.max(...r.map(x => x[0])) as 0 | 1 | 2; return [s, r.filter(x => x[0] === s && x[1]).map(x => x[1]).join(' ')]; };
/** Aplica los criterios de elección a los tres medios. */
@Component({
  selector: 'lab-media',
  template: `<div class="lab"><div class="two"><label class="field"><span>Distancia <output>{{ dist() }}</output></span><input type="range" min="0" max="5" [value]="d()" (input)="d.set(+$any($event.target).value)"></label>
      <label class="field"><span>Velocidad <output>{{ V[v()] }}</output></span><input type="range" min="0" max="3" [value]="v()" (input)="v.set(+$any($event.target).value)"></label></div>
    <div class="row" role="group" aria-label="Entorno">@for (x of E; track x; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="i === e()" (click)="e.set(i)">{{ x }}</button> }</div>
    <ul>@for (r of res(); track r.n; let i = $index) { <li [class.best]="i === best()"><b>{{ r.n }}</b><em [class]="K[r.r[0]]">{{ W[r.r[0]] }}</em><span>{{ r.r[1] }}</span></li> }</ul>
    <p class="say" aria-live="polite">{{ msg() }}</p></div>`,
  styles: `.row{margin:.8rem 0 1.1rem}ul{list-style:none;margin:0!important;padding:0!important;display:grid;gap:6px}li{display:grid;grid-template-columns:8rem 8.5rem 1fr;gap:.3rem 1rem;margin:0!important;padding:.8rem 1rem!important;background:var(--bg);border:2px solid transparent;border-radius:10px;line-height:1.4;min-height:4.4rem;align-items:center}.best{border-color:var(--acc)}em{font-style:normal;font-weight:650}.mid{color:var(--p2)}li span{color:var(--ink-2)}@media(max-width:680px){li{grid-template-columns:1fr auto}li span{grid-column:1/-1}}`,
})
export class MediaLab {
  protected readonly V = V;
  protected readonly E = E;
  protected readonly K = ['ok', 'mid', 'bad'];
  protected readonly W = ['Sirve', 'Con condiciones', 'No sirve'];
  protected readonly d = signal(1);
  protected readonly v = signal(1);
  protected readonly e = signal(0);
  protected readonly dist = computed(() => { const m = M[this.d()]; return m < 1000 ? `${m} m` : `${m / 1000} km`; });
  protected readonly res = computed(() => {
    const m = M[this.d()], v = this.v(), e = this.e(), ok: R = [0, ''];
    const cu = worst([m > 100 ? [2, 'Ethernet por cobre llega a unos 100 m por tramo.'] : ok, e === 3 ? [2, 'Un cable ata el equipo a un lugar.'] : e === 1 ? [1, 'Conviene un cable blindado y alejado de los motores.'] : e === 2 ? [1, 'Al aire libre hay que protegerlo de los rayos y de la humedad.'] : ok, v === 3 ? [2, 'No alcanza esa velocidad.'] : v === 2 ? [1, 'Pide un cable de categoría 6A.'] : ok]);
    const fi = worst([e === 3 ? [2, 'Un cable ata el equipo a un lugar.'] : ok, ok]);
    const wi = worst([m > 100 ? [1, e === 3 ? 'Hace falta la red celular.' : 'Hacen falta antenas dirigidas y vista libre entre ellas.'] : m > 30 ? [1, 'Puede necesitar otro punto de acceso.'] : ok, e === 1 ? [1, 'Los motores y las estructuras de metal empeoran la señal.'] : ok, v >= 2 ? [2, 'No sostiene esa velocidad de forma habitual.'] : v === 1 ? [1, 'Solo con buena señal y pocos equipos.'] : ok]);
    const say = (r: R, t: string): R => (r[0] ? r : [0, t]);
    return [{ n: 'Cobre', r: say(cu, 'Barato, estable y fácil de instalar.') }, { n: 'Fibra óptica', r: say(fi, m <= 100 && v < 2 && !e ? 'Funciona, pero cuesta más de lo necesario.' : m > 500 ? 'Con fibra monomodo.' : 'Le sobra capacidad y no le afectan los motores ni los rayos.') }, { n: 'Inalámbrico', r: say(wi, 'Sin obras. Comparte el aire con otros equipos.') }];
  });
  protected readonly best = computed(() => {
    const s = this.res().map(r => r.r[0]), order = this.e() === 3 ? [2] : this.e() ? [1, 0, 2] : [0, 1, 2];
    return order.find(i => s[i] === 0) ?? order.find(i => s[i] === 1) ?? -1;
  });
  protected readonly msg = computed(() => {
    const b = this.best();
    if (b < 0) return 'Ningún medio cumple todo. Hay que aceptar menos velocidad o dejar el equipo fijo.';
    return ['El cobre cumple con lo pedido y es el más económico.', 'La fibra es la opción más sólida para este caso, aunque su instalación cueste más.', this.e() === 3 ? 'Si el equipo se mueve, no hay cable que sirva.' : 'La conexión inalámbrica resuelve el caso sin tender cables.'][b];
  });
}
