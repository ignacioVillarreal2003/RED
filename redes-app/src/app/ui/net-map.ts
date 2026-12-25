import { Component, computed, inject, input, signal } from '@angular/core';
import { ICONS, IconName } from './icons';
import { Player } from './player';
import { Media } from '../core/media';

export interface NetNode { id: string; icon: IconName; label: string; /** 0 a 100 */ x: number; y: number; info?: string }
export interface NetLink { a: string; b: string; kind?: 'cable' | 'wifi' | 'wan' | 'fibra'; label?: string }
export interface NetStep { at: string; text: string; title?: string }
export interface NetZone { label: string; x: number; y: number; w: number; h: number }

/**
 * Topología interactiva. Los nodos con `info` se pueden seleccionar; con `steps`, un mensaje recorre la red.
 * En pantallas angostas el dibujo se transpone (lo horizontal pasa a vertical) para conservar el tamaño del texto.
 */
@Component({
  selector: 'app-net-map',
  imports: [Player],
  template: `
    <div class="lab">
      <svg [attr.viewBox]="'0 0 ' + W() + ' ' + H()" role="group" [attr.aria-label]="label()">
        @for (z of zs(); track z.label) { <rect class="z" [attr.x]="z.x" [attr.y]="z.y" [attr.width]="z.w" [attr.height]="z.h" rx="12" /><text class="zt" [attr.x]="z.x + 12" [attr.y]="z.y + 20">{{ z.label }}</text> }
        @for (l of ls(); track l.k) {
          <line [class]="'ln ' + l.kind" [class.hot]="hot().has(l.k)" [attr.x1]="l.x1" [attr.y1]="l.y1" [attr.x2]="l.x2" [attr.y2]="l.y2" />
          @if (l.label) { <text class="lt" [attr.x]="(l.x1 + l.x2) / 2 + (l.up ? 10 : 0)" [attr.y]="(l.y1 + l.y2) / 2 + (l.up ? 22 : -7)" [attr.text-anchor]="l.up ? 'start' : 'middle'">{{ l.label }}</text> }
        }
        @if (steps().length) { <circle class="pk" r="9" [style.transform]="'translate(' + pk().x + 'px,' + pk().y + 'px)'" /> }
        @for (n of ns(); track n.id) {
          <g class="nd" [class.tap]="n.info" [class.on]="n.id === active()" [attr.transform]="'translate(' + n.px + ' ' + n.py + ')'"
            [attr.role]="n.info ? 'button' : 'img'" [attr.tabindex]="n.info ? 0 : null" [attr.aria-label]="n.label" [attr.aria-pressed]="n.info ? sel() === n.id : null"
            (click)="pick(n)" (keydown.enter)="pick(n)" (keydown.space)="pick(n); $event.preventDefault()">
            <rect x="-30" y="-30" width="60" height="60" rx="14" /><path transform="translate(-20 -20)" [attr.d]="n.d" />
            <text [attr.x]="n.dx" y="47" text-anchor="middle">{{ n.label }}</text>
          </g>
        }
      </svg>
      @if (steps().length) { <app-player [total]="steps().length" [at]="at()" (atChange)="at.set($event); sel.set('')" /> }
      <p class="say" aria-live="polite">@if (msg(); as m) { <strong>{{ m[0] }}.</strong> {{ m[1] }} } @else { Selecciona un elemento del diagrama para ver qué hace. }</p>
    </div>`,
  styles: `
    svg{width:100%;height:auto;display:block;margin-bottom:.8rem;overflow:visible}
    .z{fill:none;stroke:var(--ink-2);stroke-opacity:.45;stroke-dasharray:5 5}.zt{font-size:13px;fill:var(--ink-2)}
    .ln{stroke:var(--ink-2);stroke-width:2.2;transition:stroke .3s}.wifi{stroke-dasharray:2 7;stroke-linecap:round;stroke-width:3}.wan{stroke-dasharray:12 5}.fibra{stroke-width:4.5;stroke-opacity:.75}.ln.hot{stroke:var(--acc);stroke-opacity:1}
    .lt{font-size:12.5px;fill:var(--ink-2);paint-order:stroke;stroke:var(--soft);stroke-width:5px}
    .nd rect{fill:var(--bg);stroke:var(--line);stroke-width:1.5;transition:stroke .2s}.nd path{fill:none;stroke:var(--ink);stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
    .nd text{font-size:14px;font-weight:550;paint-order:stroke;stroke:var(--soft);stroke-width:5px;stroke-linejoin:round}
    .tap{cursor:pointer}.tap:hover rect{stroke:var(--acc)}.on rect{stroke:var(--acc);stroke-width:3}.on path{stroke:var(--acc)}
    .nd:focus-visible{outline:none}.nd:focus-visible rect{stroke:var(--acc);stroke-width:4}
    .pk{fill:var(--acc);transition:transform .75s cubic-bezier(.5,0,.3,1)}`,
})
export class NetMap {
  readonly nodes = input.required<NetNode[]>();
  readonly links = input.required<NetLink[]>();
  readonly steps = input<NetStep[]>([]);
  readonly zones = input<NetZone[]>([]);
  readonly height = input(340);
  readonly mobileHeight = input(600);
  readonly label = input('Diagrama de red');
  private readonly media = inject(Media);
  protected readonly at = signal(0);
  protected readonly sel = signal('');
  protected readonly W = computed(() => (this.media.narrow() ? 340 : 760));
  protected readonly H = computed(() => (this.media.narrow() ? this.mobileHeight() : this.height()));
  private pos(x: number, y: number) {
    return this.media.narrow() ? { x: (y / 100) * this.W(), y: (x / 100) * (this.H() - 34) } : { x: (x / 100) * this.W(), y: (y / 100) * this.H() };
  }
  protected readonly ns = computed(() => this.nodes().map(n => { const p = this.pos(n.x, n.y), half = n.label.length * 3.9 + 2; return { ...n, px: p.x, py: p.y, dx: Math.min(Math.max(p.x, half), this.W() - half) - p.x, d: ICONS[n.icon] }; }));
  private readonly by = computed(() => new Map(this.ns().map(n => [n.id, n])));
  protected readonly ls = computed(() => this.links().map(l => {
    const a = this.by().get(l.a)!, b = this.by().get(l.b)!;
    return { k: l.a + '|' + l.b, kind: l.kind ?? 'cable', label: l.label, up: Math.abs(b.py - a.py) > 1.5 * Math.abs(b.px - a.px), x1: a.px, y1: a.py, x2: b.px, y2: b.py };
  }));
  protected readonly zs = computed(() => this.zones().map(z => { const a = this.pos(z.x, z.y), b = this.pos(z.x + z.w, z.y + z.h); return { label: z.label, x: a.x, y: a.y, w: b.x - a.x, h: b.y - a.y + (this.media.narrow() && z.x + z.w > 95 ? 30 : 0) }; }));
  protected readonly pk = computed(() => { const n = this.by().get(this.steps()[this.at()].at)!; return { x: n.px, y: n.py }; });
  protected readonly active = computed(() => this.sel() || this.steps()[this.at()]?.at || '');
  protected readonly hot = computed(() => {
    const s = new Set<string>(), st = this.steps();
    for (let i = 1; i <= this.at() && i < st.length; i++) { s.add(st[i - 1].at + '|' + st[i].at); s.add(st[i].at + '|' + st[i - 1].at); }
    return s;
  });
  protected readonly msg = computed<[string, string] | null>(() => {
    const n = this.nodes().find(x => x.id === this.sel());
    if (n?.info) return [n.label, n.info];
    const s = this.steps()[this.at()];
    return s ? [s.title ?? this.by().get(s.at)!.label, s.text] : null;
  });
  protected pick(n: NetNode) { if (n.info) this.sel.set(this.sel() === n.id ? '' : n.id); }
}
