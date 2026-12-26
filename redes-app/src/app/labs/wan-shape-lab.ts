import { Component, computed, signal } from '@angular/core';

export type WanShape = 'estrella' | 'parcial' | 'malla';
/** Enlaces de cada topología. El sitio 0 es la sede central. La malla parcial es la estrella más un anillo entre sucursales vecinas, de a pares. */
export function wanLinks(n: number, t: WanShape): [number, number][] {
  const o: [number, number][] = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (t === 'malla' || i === 0 || (t === 'parcial' && i % 2 === 1 && j === i + 1)) o.push([i, j]);
  return o;
}
/** Tramos entre cada par de sitios. Infinito si no hay camino. */
export function hops(n: number, ls: [number, number][]): number[][] {
  return Array.from({ length: n }, (_, s) => { const d = Array(n).fill(Infinity); d[s] = 0; const q = [s]; for (const x of q) for (const [a, b] of ls) { const y = a === x ? b : b === x ? a : -1; if (y >= 0 && d[y] === Infinity) { d[y] = d[x] + 1; q.push(y); } } return d; });
}
const N: Record<WanShape, string> = { estrella: 'Estrella', parcial: 'Malla parcial', malla: 'Malla completa' }, CITY = ['Sede', 'Lagos', 'Abuya', 'Kano', 'Warri', 'Enugu', 'Jos'];
/** Costo y resistencia de las topologías WAN. */
@Component({
  selector: 'lab-wan-shape',
  template: `<div class="lab"><div class="row" role="group" aria-label="Topología">@for (t of ts; track t) { <button class="btn" type="button" [attr.aria-pressed]="t === shape()" (click)="shape.set(t); cut.set([])">{{ N[t] }}</button> }</div>
    <svg viewBox="0 0 640 380" role="group" [attr.aria-label]="N[shape()] + ' con ' + n() + ' sitios'">
      @for (l of ls(); track l.k) { <g class="l" role="button" tabindex="0" [class.off]="l.off" [attr.aria-label]="(l.off ? 'Reparar' : 'Cortar') + ' el enlace ' + C[l.a] + ' a ' + C[l.b]" (click)="flip(l.k)" (keydown.enter)="flip(l.k)" (keydown.space)="flip(l.k); $event.preventDefault()"><line class="hit" [attr.x1]="xy(l.a)[0]" [attr.y1]="xy(l.a)[1]" [attr.x2]="xy(l.b)[0]" [attr.y2]="xy(l.b)[1]" /><line [attr.x1]="xy(l.a)[0]" [attr.y1]="xy(l.a)[1]" [attr.x2]="xy(l.b)[0]" [attr.y2]="xy(l.b)[1]" /></g> }
      @for (i of ids(); track i) { <g [attr.transform]="'translate(' + xy(i)[0] + ' ' + xy(i)[1] + ')'"><circle [class.hub]="i === 0" [class.lost]="lost(i)" [attr.r]="i ? 34 : 40" /><text [class.w]="i === 0" y="5" text-anchor="middle">{{ C[i] }}</text></g> }</svg>
    <label class="field"><span>Sitios <output>{{ n() }}</output></span><input type="range" min="3" max="7" [value]="n()" (input)="n.set(+$any($event.target).value); cut.set([])"></label>
    <dl><div><dt>Enlaces que se pagan</dt><dd class="num">{{ all().length }}</dd></div><div><dt>Tramos entre dos sucursales</dt><dd class="num">{{ far() }}</dd></div><div><dt>Pares sin comunicación</dt><dd class="num" [class.bad]="broken()">{{ broken() }}</dd></div></dl>
    <p class="say" aria-live="polite">{{ msg() }}</p></div>`,
  styles: `svg{display:block;width:100%;height:auto;margin:.6rem 0}line{stroke:var(--acc);stroke-width:4}.hit{stroke:transparent;stroke-width:26}.l{cursor:pointer;outline:none}.l:hover line:last-child,.l:focus-visible line:last-child{stroke-width:8}.off line:last-child{stroke:var(--bad);stroke-dasharray:4 9}circle{fill:var(--bg);stroke:var(--ink-2);stroke-width:2}.hub{fill:var(--acc);stroke:none}.lost{stroke:var(--bad);stroke-width:4}svg text{font-size:15px;font-weight:600}svg .w{fill:var(--bg)}
    dl{display:flex;flex-wrap:wrap;gap:.6rem 2.4rem;margin:1rem 0 0!important}dt{margin:0!important;font-weight:400!important;font-size:.93rem;color:var(--ink-2)}dd{margin:0!important;font-size:1.15rem}@media(max-width:680px){svg text{font-size:27px}circle{r:46px}}`,
})
export class WanShapeLab {
  protected readonly N = N;
  protected readonly C = CITY;
  protected readonly ts = Object.keys(N) as WanShape[];
  protected readonly shape = signal<WanShape>('estrella');
  protected readonly n = signal(5);
  protected readonly cut = signal<string[]>([]);
  protected readonly ids = computed(() => Array.from({ length: this.n() }, (_, i) => i));
  protected readonly all = computed(() => wanLinks(this.n(), this.shape()));
  protected readonly ls = computed(() => this.all().map(([a, b]) => { const k = `${a}-${b}`; return { a, b, k, off: this.cut().includes(k) }; }));
  private readonly d = computed(() => hops(this.n(), this.ls().filter(l => !l.off).map(l => [l.a, l.b])));
  protected xy(i: number): [number, number] {
    // En malla, todos sobre la misma curva: así ningún enlace pasa por detrás de un tercer sitio.
    const n = this.n(), ring = this.shape() === 'malla'; if (!i && !ring) return [320, 190];
    const a = ring ? (i / n) * 2 * Math.PI - Math.PI / 2 : n === 3 ? [0, -2.5, -.64][i] : ((i - 1) / (n - 1)) * 2 * Math.PI - Math.PI / 2;
    return [320 + 245 * Math.cos(a), 190 + 142 * Math.sin(a)]; }
  protected flip(k: string) { this.cut.update(c => (c.includes(k) ? c.filter(x => x !== k) : [...c, k])); }
  private readonly pairs = computed(() => this.d().flatMap((r, i) => r.slice(i + 1).map((h, j) => ({ i, j: i + 1 + j, h }))));
  protected lost(i: number) { return this.d()[i].every((h, j) => j === i || h === Infinity); }
  protected readonly broken = computed(() => this.pairs().filter(p => p.h === Infinity).length);
  protected readonly far = computed(() => { const h = this.pairs().filter(p => p.i && p.h < Infinity).map(p => p.h); if (!h.length) return 'ninguno'; const a = Math.min(...h), b = Math.max(...h); return a === b ? `${a}` : `${a} a ${b}`; });
  protected readonly msg = computed(() => {
    const c = this.cut().length, b = this.broken();
    if (c && !b) return 'Con el corte, los datos dan un rodeo y todos siguen comunicados. Eso es lo que se paga con enlaces de más.';
    if (b) return this.shape() === 'estrella' ? 'Cada sucursal depende de un solo enlace. Al cortarlo queda aislada, y ninguna otra puede ayudarla.' : 'Hicieron falta varios cortes para dejar a alguien aislado.';
    return { estrella: 'Es la más barata: un enlace por sucursal. Todo lo que va de una sucursal a otra pasa por la sede. Toca un enlace para cortarlo.', parcial: 'Se agregan enlaces solo donde hacen falta. Es el punto medio que eligen muchas empresas. Corta alguno.', malla: `Cada sitio llega a los demás en un tramo. Con ${this.n()} sitios son ${this.all().length} enlaces, y la cuenta crece cada vez más rápido.` }[this.shape()];
  });
}
