import { Component, computed, signal } from '@angular/core';
import { base, num } from './host-table-lab';

const X = [
  { c: 'interface G0/0/0\n ip address 10.61.0.1 255.255.255.0\n no shutdown', n: 'Configurar la interfaz de la red local' },
  { c: 'interface G0/0/1\n ip address 10.69.1.2 255.255.255.252\n no shutdown', n: 'Configurar el enlace con la sede' },
  { c: 'ip route 10.50.11.0 255.255.255.0 10.69.1.1', n: 'Escribir una ruta hacia la oficina de la sede' },
  { c: 'router ospf 1\n network 10.0.0.0 0.255.255.255 area 0', n: 'Activar OSPF, que ya usan la sede y Kano' },
  { c: 'ip route 0.0.0.0 0.0.0.0 10.69.1.1', n: 'Escribir la ruta predeterminada' },
];
const D = [['10.61.0.10', 'su red local'], ['10.50.11.21', 'la oficina de la sede'], ['10.62.0.10', 'la sucursal de Kano'], ['198.51.100.10', 'Internet']];
interface R { c: string; net: string; len: number; x: string }
/** La tabla de LAGOS según lo configurado. `cut`: el cable hacia la sede está desconectado. */
export function lagos(on: boolean[], cut: boolean): R[] {
  const wan = on[1] && !cut, o: R[] = [];
  if (wan && on[4]) o.push({ c: 'S*', net: '0.0.0.0', len: 0, x: '[1/0] via 10.69.1.1' });
  if (wan && on[2]) o.push({ c: 'S', net: '10.50.11.0', len: 24, x: '[1/0] via 10.69.1.1' });
  if (on[0]) o.push({ c: 'C', net: '10.61.0.0', len: 24, x: 'conectada, G0/0/0' }, { c: 'L', net: '10.61.0.1', len: 32, x: 'propia, G0/0/0' });
  if (wan && on[3]) o.push({ c: 'O', net: '10.62.0.0', len: 24, x: '[110/3] via 10.69.1.1, G0/0/1' });
  if (wan) o.push({ c: 'C', net: '10.69.1.0', len: 30, x: 'conectada, G0/0/1' }, { c: 'L', net: '10.69.1.2', len: 32, x: 'propia, G0/0/1' });
  return o;
}
/** Una tabla de enrutamiento que crece con cada orden y se achica con un cable. */
@Component({
  selector: 'lab-table-grow',
  template: `<div class="lab"><p class="h">Lo que se configura en LAGOS</p>@for (x of X; track x.n; let i = $index) { <label class="check"><input type="checkbox" [checked]="on()[i]" (change)="flip(i)"><span>{{ x.n }}<code>{{ x.c }}</code></span></label> }
    <label class="check cut"><input type="checkbox" [checked]="cut()" (change)="cut.set(!cut())"><span>Desenchufar el cable hacia la sede</span></label>
    <h4>Tabla de LAGOS <span class="num">{{ rows().length }} {{ rows().length === 1 ? 'línea' : 'líneas' }}</span></h4>
    <ul class="num">@for (r of rows(); track r.net + r.len) { <li><b>{{ r.c }}</b><span>{{ r.net }}/{{ r.len }}</span><span class="x">{{ r.x }}</span></li> } @empty { <li class="e">Vacía. No llega a ninguna parte.</li> }</ul>
    <h4>¿Sabe adónde enviar un paquete para…?</h4>
    <ul>@for (d of D; track d[0]; let i = $index) { <li class="d"><span><span class="num">{{ d[0] }}</span> {{ d[1] }}</span><b [class]="via()[i] ? 'ok' : 'bad'">{{ via()[i] || 'No' }}</b></li> }</ul>
    <p class="say" aria-live="polite">{{ msg() }}</p></div>`,
  styles: `.h{font-weight:600}.check{align-items:flex-start;padding:.4rem 0}.check input{margin-top:.35rem}code{display:block;white-space:pre-wrap;background:none!important;padding:0!important;color:var(--ink-2)}.cut{border-top:1px solid var(--line);margin-top:.4rem}h4{margin:1.1rem 0 .4rem!important;display:flex;justify-content:space-between;font-size:1rem}ul{list-style:none;padding:0!important;margin:0!important;display:grid;gap:.35rem}li{margin:0!important;padding:.45rem .8rem!important;display:grid;grid-template-columns:2rem minmax(8.500rem,1fr) minmax(0,2fr);gap:.1rem .8rem;border:1px solid var(--line);border-radius:9px;background:var(--bg);font-size:.95rem}li b{color:var(--acc)}.e{display:block}.d{display:flex;justify-content:space-between}li b.ok{color:var(--ok)}li b.bad{color:var(--bad)}.x{color:var(--ink-2);font-weight:500}.say{min-height:6rem}@media(max-width:680px){li{grid-template-columns:2rem 1fr}.x{grid-column:2}}`,
})
export class TableGrowLab {
  protected readonly X = X; protected readonly D = D;
  protected readonly on = signal([true, false, false, false, false]);
  protected readonly cut = signal(false);
  protected flip(i: number) { this.on.update(o => o.map((v, k) => (k === i ? !v : v))); }
  protected readonly rows = computed(() => lagos(this.on(), this.cut()));
  protected readonly via = computed(() => D.map(([ip]) => { const d = num(ip)!, r = this.rows().filter(q => base(d, q.len) === num(q.net)).sort((a, b) => b.len - a.len)[0]; return r ? (r.c === 'S*' ? 'Sí, por la predeterminada' : `Sí, por la línea ${r.c}`) : ''; }));
  protected readonly msg = computed(() => {
    const o = this.on(), late = o[2] || o[3] || o[4];
    if (this.cut() && o[1]) return late ? 'Se fueron las líneas del enlace y, con ellas, todas las que se apoyaban en él. La configuración sigue escrita: al volver el cable, las rutas reaparecen solas.' : 'Una red conectada solo figura mientras su interfaz está activa.';
    if (!o[1] && late) return 'Escribiste rutas, y no aparecen. Su siguiente salto, 10.69.1.1, está en una red que LAGOS todavía no conoce.';
    if (!o[0] && !o[1]) return 'Un router recién sacado de la caja no conoce ninguna red.';
    if (o[4] && !o[2] && !o[3] && o[1]) return 'Con una sola línea remota llega a todo. A Lagos le alcanza, porque tiene una única salida.';
    if (o[2] && o[3] && !o[4]) return 'La oficina y Kano se conocen por caminos distintos: una la escribió una persona, la otra la contó la sede. Falta Internet.';
    if (late) return 'Cada línea remota dice a quién entregarle el paquete, no el camino completo.';
    return 'Cada interfaz activa aporta dos líneas: C, la red, y L, la dirección propia. Nadie las escribió.';
  });
}
