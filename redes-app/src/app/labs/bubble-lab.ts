import { Component, computed, inject, signal } from '@angular/core';
import { Media } from '../core/media';
import { ICONS, IconName } from '../ui/icons';

/** Posición en pantalla ancha y en pantalla angosta. */
const N: { id: string; l: string; i: IconName; w: [number, number]; m: [number, number] }[] = [
  { id: 'pc', l: 'Tu PC', i: 'pc', w: [75, 70], m: [75, 55] },
  { id: 'im', l: 'Impresora', i: 'printer', w: [75, 200], m: [265, 55] },
  { id: 'sw', l: 'Switch', i: 'switch', w: [225, 135], m: [170, 150] },
  { id: 'ro', l: 'Router', i: 'router', w: [360, 135], m: [170, 245] },
  { id: 'in', l: 'Internet', i: 'cloud', w: [495, 135], m: [170, 340] },
  { id: 'dn', l: 'Servidor DNS', i: 'server', w: [640, 70], m: [75, 430] },
  { id: 'we', l: 'Servidor web', i: 'server', w: [640, 200], m: [265, 430] },
];
const L = [['pc', 'sw'], ['im', 'sw'], ['sw', 'ro'], ['ro', 'in'], ['in', 'dn'], ['in', 'we']];
const D = [
  { n: 'Dirección IP y máscara', v: '192.168.0.10 /24' },
  { n: 'Puerta de enlace', v: '192.168.0.1' },
  { n: 'Servidor DNS', v: '192.0.2.53' },
];
/** La red completa frente a lo que conoce un dispositivo, y qué falla al quitarle un dato. */
@Component({
  selector: 'lab-bubble',
  template: `<div class="lab"><div class="row" role="group" aria-label="Punto de vista"><button class="btn" type="button" [attr.aria-pressed]="!inside()" (click)="inside.set(false)">Como la vemos nosotros</button><button class="btn" type="button" [attr.aria-pressed]="inside()" (click)="inside.set(true)">Como la ve la PC</button></div>
    <svg [attr.viewBox]="s() ? '0 0 340 490' : '0 0 715 262'" role="img" [attr.aria-label]="inside() ? 'La PC sola dentro de una burbuja' : 'Red completa con siete elementos'">
      <circle class="bub" [class.show]="inside()" [attr.cx]="ns()[0].x" [attr.cy]="ns()[0].y + 8" r="58" />
      <g class="rest" [class.off]="inside()">@for (l of ls(); track $index) { <line [attr.x1]="l[0].x" [attr.y1]="l[0].y" [attr.x2]="l[1].x" [attr.y2]="l[1].y" /> }</g>
      @for (n of ns(); track n.id) { <g class="rest" [class.off]="inside() && n.id !== 'pc'" [attr.transform]="'translate(' + n.x + ' ' + n.y + ')'">@if (!inside() || n.id !== 'pc') { <rect x="-27" y="-27" width="54" height="54" rx="13" /> }<path transform="translate(-20 -20)" [attr.d]="I[n.i]" /><text y="43" text-anchor="middle">{{ n.l }}</text></g> }
    </svg>
    <div class="two">
      <fieldset><legend>Lo que sabe la PC</legend>@for (d of D; track d.n; let i = $index) { <label class="check"><input type="checkbox" [checked]="on()[i]" (change)="flip(i)"><span>{{ d.n }}<b class="num" [class.no]="!on()[i]">{{ on()[i] ? d.v : 'Desconocido' }}</b></span></label> }</fieldset>
      <div><p class="h">Lo que puede hacer</p><ul>@for (t of tests(); track t.n) { <li><b [class]="t.ok ? 'ok' : 'bad'">{{ t.ok ? 'Funciona' : 'Falla' }}</b>{{ t.n }}</li> }</ul></div>
    </div>
    <p class="say" aria-live="polite">{{ msg() }}</p></div>`,
  styles: `svg{display:block;width:100%;max-height:520px;margin:1rem 0 1.2rem}line{stroke:var(--ink-2);stroke-width:2.2}rect{fill:var(--bg);stroke:var(--line);stroke-width:1.5}path{fill:none;stroke:var(--ink);stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}text{font-size:14px;font-weight:550;paint-order:stroke;stroke:var(--soft);stroke-width:5px}
    .rest{transition:opacity .45s}.off{opacity:0}.bub{fill:var(--tint);stroke:var(--acc);stroke-width:2.5;opacity:0;transition:opacity .45s}.bub.show{opacity:1}
    fieldset{border:0;padding:0;margin:0;min-width:0}legend,.h{font-weight:650;padding:0;margin-bottom:.5rem!important}.check{padding:.3rem 0}.check span{display:grid;line-height:1.35}.no{color:var(--ink-2);font-weight:400}ul{list-style:none;padding:0!important;margin:0!important}li{display:grid;grid-template-columns:5.2rem 1fr;gap:.6rem;line-height:1.35;padding:.5rem 0!important;margin:0!important}`,
})
export class BubbleLab {
  protected readonly I = ICONS;
  protected readonly D = D;
  protected readonly s = inject(Media).narrow;
  protected readonly inside = signal(false);
  protected readonly on = signal([true, true, true]);
  protected readonly ns = computed(() => N.map(n => { const [x, y] = this.s() ? n.m : n.w; return { ...n, x, y }; }));
  protected readonly ls = computed(() => L.map(l => l.map(id => this.ns().find(n => n.id === id)!)));
  protected readonly tests = computed(() => {
    const [ip, gw, dns] = this.on();
    return [{ n: 'Imprimir en 192.168.0.50, en la misma red', ok: ip }, { n: 'Llegar a 203.0.113.10, en otra red', ok: ip && gw }, { n: 'Abrir www.example.com por su nombre', ok: ip && gw && dns }];
  });
  protected readonly msg = computed(() => {
    const [ip, gw, dns] = this.on();
    if (!ip) return 'Sin dirección propia no hay remitente que escribir ni forma de recibir respuestas. Los otros dos datos no sirven de nada.';
    if (!gw) return 'La PC compara direcciones y nota que el destino está en otra red, pero no sabe a quién entregarle el mensaje. La consulta DNS falla por lo mismo, porque ese servidor también está afuera.';
    if (!dns) return 'Hay conexión con Internet, pero la PC no puede traducir el nombre. Es el caso típico de «tengo señal y no abre ninguna página».';
    return this.inside() ? 'Esto es todo lo que tiene: tres datos sobre sí misma. Desmarca uno para ver qué deja de funcionar.' : 'Vemos siete elementos y sus conexiones. Cambia de punto de vista para ver qué queda.';
  });
  protected flip(i: number) { this.on.update(a => a.map((v, k) => (k === i ? !v : v))); this.inside.set(true); }
}
