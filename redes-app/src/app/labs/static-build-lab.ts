import { Component, computed, signal } from '@angular/core';
import { base, num } from './host-table-lab';

const G = [
  { q: 'Llegar a la oficina de la sede, 10.50.11.0/24, por el enlace directo.', net: '10.50.11.0', len: 24, hop: '10.69.1.1' },
  { q: 'Llegar con una sola línea a todas las redes de la sede, que empiezan con 10.50, por el enlace directo.', net: '10.50.0.0', len: 16, hop: '10.69.1.1' },
  { q: 'Enviar todo lo desconocido a la sede.', net: '0.0.0.0', len: 0, hop: '10.69.1.1' },
  { q: 'Llegar solo al servidor 10.50.10.5, y a ningún otro equipo, pasando por Kano.', net: '10.50.10.5', len: 32, hop: '10.69.9.2' },
];
const NETS = ['10.50.11.0', '10.50.11.21', '10.50.0.0', '10.50.10.5', '10.61.0.0', '0.0.0.0'];
const MASKS: [string, number][] = [['255.255.255.255', 32], ['255.255.255.0', 24], ['255.255.0.0', 16], ['0.0.0.0', 0]];
const HOPS: [string, string][] = [['10.69.1.1', 'sede, en el enlace directo'], ['10.69.1.2', 'LAGOS, en el enlace directo'], ['10.69.9.2', 'Kano, en el enlace con LAGOS'], ['10.50.11.1', 'sede, en la red de la oficina']];
/** Qué contesta el router a una ruta estática. */
export function judge(g: (typeof G)[number], net: string, len: number, hop: string): [ok: boolean, head: string, text: string] {
  const n = num(net)!;
  if (base(n, len) !== n) return [false, '%Inconsistent address and mask', `Con esa máscara, ${net} es un equipo dentro de una red, no la red. El router rechaza la orden.`];
  if (hop === '10.69.1.2') return [false, '%Invalid next hop address (it\'s this router)', 'Esa dirección es del propio LAGOS. El siguiente salto es siempre el vecino.'];
  if (net === g.net && len === g.len && hop === g.hop) return [true, 'La ruta entra en la tabla.', 'Dice a qué red, de qué tamaño y a quién entregarle el paquete.'];
  if (hop === '10.50.11.1') return [false, 'La orden se acepta, y la ruta no sirve.', '10.50.11.1 es de R1, sí, pero está del otro lado. El siguiente salto tiene que ser una dirección que LAGOS alcance por un enlace propio.'];
  const a = num(g.net)!, covers = len <= g.len && base(a, len) === n;
  if (!covers) return [false, 'La ruta entra en la tabla, pero no cumple el objetivo.', len > g.len && base(n, g.len) === a ? 'Cubre solo una parte de lo que se pide.' : 'Los destinos que pide el objetivo no coinciden con esa red.'];
  if (hop !== g.hop) return [false, 'Es la red correcta por el camino equivocado.', 'Relee por dónde tiene que ir el tráfico.'];
  return [false, 'Funciona, y cubre de más.', 'El destino coincide con esta ruta, pero también muchos otros que el objetivo no menciona.'];
}
/** Armar órdenes ip route a partir de un objetivo. */
@Component({
  selector: 'lab-static-build',
  template: `<div class="lab"><p class="q"><b class="num">{{ i() + 1 }} de {{ G.length }}</b> {{ G[i()].q }}</p>
    <div class="three"><label class="field"><span>Red</span><select class="num" (change)="net.set($any($event.target).value)">@for (n of NETS; track n) { <option [value]="n" [selected]="n === net()">{{ n }}</option> }</select></label><label class="field"><span>Máscara</span><select class="num" (change)="len.set(+$any($event.target).value)">@for (m of MASKS; track m[1]) { <option [value]="m[1]" [selected]="m[1] === len()">{{ m[0] }}</option> }</select></label><label class="field"><span>Siguiente salto</span><select class="num" (change)="hop.set($any($event.target).value)">@for (h of HOPS; track h[0]) { <option [value]="h[0]" [selected]="h[0] === hop()">{{ h[0] }} ({{ h[1] }})</option> }</select></label></div>
    <p class="cmd num">LAGOS(config)# ip route {{ net() }} {{ mask() }} {{ hop() }}</p>
    <p class="say" aria-live="polite"><strong [class]="r()[0] ? 'ok' : 'bad'">{{ r()[1] }}</strong> {{ r()[2] }}</p>
    <div class="row"><button class="btn" [class.pri]="r()[0]" type="button" (click)="i.set((i() + 1) % G.length)">{{ i() === G.length - 1 ? 'Volver a empezar' : 'Siguiente objetivo' }}</button></div></div>`,
  styles: `.q{font-weight:600;line-height:1.45;min-height:4.500rem}.q b{display:block;color:var(--acc);font-size:.93rem}.three{display:grid;grid-template-columns:1fr 1fr 1fr;gap:1rem;margin:1rem 0}select{width:100%;min-width:0}.cmd{background:var(--bg);border:1px solid var(--line);border-radius:9px;padding:.7rem .9rem;overflow-wrap:anywhere}.say{min-height:6.500rem}.say .ok{color:var(--ok)}.say .bad{color:var(--bad)}@media(max-width:680px){.three{grid-template-columns:1fr}}`,
})
export class StaticBuildLab {
  protected readonly G = G; protected readonly NETS = NETS; protected readonly MASKS = MASKS; protected readonly HOPS = HOPS;
  protected readonly i = signal(0);
  protected readonly net = signal('10.50.11.21'); protected readonly len = signal(24); protected readonly hop = signal('10.69.1.1');
  protected readonly mask = computed(() => MASKS.find(m => m[1] === this.len())![0]);
  protected readonly r = computed(() => judge(G[this.i()], this.net(), this.len(), this.hop()));
}
