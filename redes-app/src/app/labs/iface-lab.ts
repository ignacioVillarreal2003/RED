import { Component, computed, signal } from '@angular/core';

const N = [{ ip: '192.168.1.1', b: 24 }, { ip: '192.168.2.1', b: 24 }, { ip: '192.168.3.1', b: 24 }, { ip: '10.1.0.1', b: 16 }, { ip: '10.0.0.1', b: 8 }];
const L = ['Administración', 'Contabilidad', 'Invitados'], MASK: Record<number, string> = { 8: '255.0.0.0', 16: '255.255.0.0', 24: '255.255.255.0' };
const num = (s: string) => s.split('.').reduce((a, q) => a * 256 + +q, 0);
/** Un router con tres interfaces: cada una necesita su propia red. */
@Component({
  selector: 'lab-iface',
  template: `<div class="lab"><div class="g">@for (l of L; track l; let i = $index) { <section [class.err]="bad().has(i)"><h4>{{ l }}</h4><label class="field"><span>Dirección de la interfaz</span><select class="num" (change)="put(i, +$any($event.target).value)">@for (n of N; track n.ip; let k = $index) { <option [value]="k" [selected]="v()[i] === k">{{ n.ip }}/{{ n.b }}</option> }</select></label><p>Red <b class="num">{{ net(v()[i]) }}</b></p></section> }</div>
    <p class="q">Conecta una PC en</p><div class="row" role="group" aria-label="Dónde se conecta la PC">@for (l of L; track l; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="p() === i" (click)="p.set(i)">{{ l }}</button> }</div>
    @if (!bad().size) { <dl><div><dt>Dirección de la PC</dt><dd class="num">{{ pc() }}</dd></div><div><dt>Máscara de subred</dt><dd class="num">{{ MASK[N[v()[p()]].b] }}</dd></div><div><dt>Puerta de enlace</dt><dd class="num gw">{{ N[v()[p()]].ip }}</dd></div></dl> }
    <p class="say" aria-live="polite"><strong [class]="bad().size ? 'bad' : 'ok'">{{ msg()[0] }}</strong> {{ msg()[1] }}</p></div>`,
  styles: `.g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.7rem}section{background:var(--bg);border:2px solid var(--line);border-radius:12px;padding:.9rem;min-width:0}section.err{border-color:var(--bad)}h4{margin:0 0 .5rem!important;font-size:1.05rem}section p{margin:.6rem 0 0!important;font-size:.95rem}select{width:100%;min-width:0}.q{margin:1.1rem 0 .5rem!important;font-weight:600}dl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.6rem;margin:1rem 0 0!important}dl div{background:var(--bg);border-radius:8px;padding:.6rem .8rem}dt{margin:0!important;font-weight:400!important;font-size:.9rem;color:var(--ink-2)}dd{margin:0!important}.gw{color:var(--acc);font-weight:700}.say{margin-top:1rem}.say .ok{color:var(--ok)}.say .bad{color:var(--bad)}@media(max-width:680px){.g,dl{grid-template-columns:minmax(0,1fr)}}`,
})
export class IfaceLab {
  protected readonly N = N; protected readonly L = L; protected readonly MASK = MASK;
  protected readonly v = signal([0, 1, 2]);
  protected readonly p = signal(0);
  protected put(i: number, k: number) { this.v.update(a => a.map((x, j) => (j === i ? k : x))); }
  protected net(k: number) { const n = N[k], o = n.ip.split('.'), c = n.b / 8; return [...o.slice(0, c), ...Array(4 - c).fill('0')].join('.') + '/' + n.b; }
  private hit(a: number, b: number) { const m = 2 ** (32 - Math.min(N[a].b, N[b].b)); return Math.floor(num(N[a].ip) / m) === Math.floor(num(N[b].ip) / m); }
  private readonly pair = computed<[number, number] | null>(() => { const v = this.v(); for (const [a, b] of [[0, 1], [0, 2], [1, 2]]) if (this.hit(v[a], v[b])) return [a, b]; return null; });
  protected readonly bad = computed(() => { const v = this.v(), s = new Set<number>(); for (const [a, b] of [[0, 1], [0, 2], [1, 2]]) if (this.hit(v[a], v[b])) { s.add(a); s.add(b); } return s; });
  protected readonly pc = computed(() => N[this.v()[this.p()]].ip.replace(/\.1$/, '.25'));
  protected readonly msg = computed<[string, string]>(() => {
    const q = this.pair(), v = this.v();
    if (q) return v[q[0]] === v[q[1]]
      ? ['Dirección repetida.', `${L[q[0]]} y ${L[q[1]]} no pueden usar la misma. Con dos salidas hacia una sola red, el router no sabría por cuál enviar.`]
      : ['Las redes se superponen.', `${this.net(v[q[0]])} y ${this.net(v[q[1]])} tienen direcciones en común. Un router profesional rechaza esta configuración.`];
    return ['Tres redes separadas.', `Desde ${L[this.p()]} se sale por ${N[v[this.p()]].ip}. Las otras dos direcciones también son del router, pero no sirven como puerta de enlace para esta PC.`];
  });
}
