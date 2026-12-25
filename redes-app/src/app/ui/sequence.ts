import { Component, computed, inject, input, signal } from '@angular/core';
import { ICONS, IconName } from './icons';
import { Player } from './player';
import { Media } from '../core/media';

export interface Actor { label: string; icon: IconName }
export interface Msg { from: number; to: number; label: string; text: string }

/** Diagrama de secuencia que se revela mensaje a mensaje. */
@Component({
  selector: 'app-sequence',
  imports: [Player],
  template: `<div class="lab">
    <svg [attr.viewBox]="'0 0 ' + W() + ' ' + H()" role="img" [attr.aria-label]="alt()">
      @for (a of people(); track a.label) {
        <line class="life" [attr.x1]="a.x" y1="74" [attr.x2]="a.x" [attr.y2]="H()" />
        <path class="ic" [attr.transform]="'translate(' + (a.x - 20) + ' 4)'" [attr.d]="a.d" /><text class="an" [attr.x]="a.x" y="64" text-anchor="middle">{{ a.label }}</text>
      }
      @for (m of ms(); track $index; let i = $index) {
        @if (i <= at()) {
          <g class="m" [class.cur]="i === at()">
            @if (m.self) { <circle [attr.cx]="m.x1" [attr.cy]="m.y" r="6" /> }
            @else { <line [attr.x1]="m.x1" [attr.y1]="m.y" [attr.x2]="m.x2" [attr.y2]="m.y" pathLength="1" /><path [attr.d]="m.head" /> }
            <text [attr.x]="m.tx" [attr.y]="m.y - 10" text-anchor="middle">{{ m.label }}</text>
          </g>
        }
      }
    </svg>
    <app-player [total]="msgs().length" [(at)]="at" [delay]="3200" />
    <p class="say" aria-live="polite"><strong>{{ msgs()[at()].label }}{{ msgs()[at()].label.endsWith('?') ? '' : '.' }}</strong> {{ msgs()[at()].text }}</p></div>`,
  styles: `svg{width:100%;height:auto;display:block;margin-bottom:1rem}
    .life{stroke:var(--line);stroke-width:2}.ic{fill:none;stroke:var(--ink);stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}.an{font-size:14px;font-weight:600}
    .m line{stroke:var(--ink-2);stroke-width:2;stroke-dasharray:1}.m path,.m circle{fill:var(--ink-2)}.m text{font-size:13.5px;paint-order:stroke;stroke:var(--soft);stroke-width:5px;stroke-linejoin:round}
    .cur line{stroke:var(--acc);stroke-width:3;animation:draw .55s ease-out}.cur path,.cur circle{fill:var(--acc)}.cur text{font-weight:650}
    @keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}`,
})
export class Sequence {
  readonly actors = input.required<Actor[]>();
  readonly msgs = input.required<Msg[]>();
  readonly alt = input('Diagrama de secuencia');
  private readonly media = inject(Media);
  protected readonly at = signal(0);
  protected readonly W = computed(() => (this.media.narrow() ? 340 : 720));
  protected readonly H = computed(() => 100 + this.msgs().length * 48);
  private x(i: number) { const n = this.actors().length, pad = this.media.narrow() ? 57 : 90; return pad + (i * (this.W() - 2 * pad)) / (n - 1); }
  protected readonly people = computed(() => this.actors().map((a, i) => ({ ...a, x: this.x(i), d: ICONS[a.icon] })));
  protected readonly ms = computed(() => this.msgs().map((m, i) => {
    const x1 = this.x(m.from), x2 = this.x(m.to), y = 116 + i * 48, s = x2 > x1 ? -1 : 1, half = m.label.length * 3.5 + 4;
    return { self: m.from === m.to, label: m.label, x1, x2: x2 + s * 6, y, head: `M${x2} ${y}l${s * 11} -6v12z`, tx: Math.min(Math.max((x1 + x2) / 2, half), this.W() - half) };
  }));
}
