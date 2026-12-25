import { Component, computed, signal } from '@angular/core';
import { ICONS } from '../ui/icons';

const X = [50, 145, 240, 335, 430];
/** Un cable compartido frente a un cable por equipo, y qué pasa al cortar uno. */
@Component({
  selector: 'lab-bus',
  template: `<div class="lab"><div class="row" role="group" aria-label="Topología"><button class="btn" type="button" [attr.aria-pressed]="!star()" (click)="set(false)">Bus coaxial</button><button class="btn" type="button" [attr.aria-pressed]="star()" (click)="set(true)">Un cable por equipo</button></div>
    <svg viewBox="0 0 480 215" role="group" aria-label="Diagrama de la red">
      @if (star()) { <rect class="sw" x="195" y="6" width="90" height="36" rx="7" /><text x="240" y="29" text-anchor="middle">Switch</text> }
      @else { <rect class="tm" x="8" y="36" width="12" height="24" rx="2" /><rect class="tm" x="460" y="36" width="12" height="24" rx="2" />@for (x of X; track x) { <line class="wire" [class.dead]="cut() >= 0" [attr.x1]="x" y1="48" [attr.x2]="x" y2="132" /> } }
      @for (l of ls(); track $index; let i = $index) { <g class="hit" role="button" tabindex="0" [attr.aria-label]="(cut() === i ? 'Reparar' : 'Cortar') + ' el tramo ' + (i + 1)" (click)="flip(i)" (keydown.enter)="flip(i)" (keydown.space)="flip(i); $event.preventDefault()"><line class="big" [attr.x1]="l[0]" [attr.y1]="l[1]" [attr.x2]="l[2]" [attr.y2]="l[3]" /><line class="wire" [class.cut]="cut() === i" [class.dead]="!star() && cut() >= 0" [attr.x1]="l[0]" [attr.y1]="l[1]" [attr.x2]="l[2]" [attr.y2]="l[3]" />@if (cut() === i) { <path class="x" [attr.d]="'M' + ((l[0] + l[2]) / 2 - 8) + ' ' + ((l[1] + l[3]) / 2 - 8) + 'l16 16m0-16l-16 16'" /> }</g> }
      @for (x of X; track x; let i = $index) { <g [class.down]="off(i)" [attr.transform]="'translate(' + x + ' 156)'"><rect class="pc" x="-28" y="-26" width="56" height="52" rx="10" /><path class="ic" transform="translate(-20 -20)" [attr.d]="pc" /><text y="46" text-anchor="middle">{{ off(i) ? 'Sin red' : 'PC ' + (i + 1) }}</text></g> }
    </svg>
    <p class="say" aria-live="polite">{{ msg() }}</p></div>`,
  styles: `svg{display:block;width:100%;height:auto;margin:1rem 0}.wire{stroke:var(--acc);stroke-width:5}.dead{stroke:var(--ink-2);opacity:.5}.cut{stroke:var(--bad);stroke-dasharray:5 6;opacity:1}.big{stroke:transparent;stroke-width:28}.hit{cursor:pointer}.hit:hover .wire{stroke-width:8}.hit:focus-visible{outline:none}.hit:focus-visible .wire{stroke-width:9}.x{stroke:var(--bad);stroke-width:4;fill:none}.tm{fill:var(--ink)}.sw{fill:var(--bg);stroke:var(--ink);stroke-width:2}.pc{fill:var(--bg);stroke:var(--line);stroke-width:1.5}.ic{fill:none;stroke:var(--ink);stroke-width:1.9;stroke-linecap:round}.down .pc{stroke:var(--bad)}.down .ic{opacity:.35}.down text{fill:var(--bad)!important}svg text{font-size:14px;font-weight:550}@media(max-width:680px){svg text{font-size:18px}}`,
})
export class BusLab {
  protected readonly X = X;
  protected readonly pc = ICONS.pc;
  protected readonly star = signal(false);
  protected readonly cut = signal(-1);
  protected readonly ls = computed(() => this.star() ? X.map((x, i) => [205 + i * 17.5, 42, x, 130]) : [20, ...X].map((x, i) => [x, 48, [...X, 460][i], 48]));
  protected off(i: number) { return this.cut() >= 0 && (!this.star() || this.cut() === i); }
  protected set(v: boolean) { this.star.set(v); this.cut.set(-1); }
  protected flip(i: number) { this.cut.set(this.cut() === i ? -1 : i); }
  protected readonly msg = computed(() => this.cut() < 0
    ? (this.star() ? 'Cada PC tiene su propio cable hasta el switch. Selecciona uno para cortarlo.' : 'Las cinco PC comparten un solo cable, con una pieza en cada punta que absorbe la señal. Selecciona un tramo para cortarlo.')
    : (this.star() ? `Solo la PC ${this.cut() + 1} queda sin red, y ya sabes qué cable revisar.` : 'Se cae la red entera. En el corte, la señal rebota y se mezcla con las demás. Además, nadie sabe en qué parte del cable está el problema.'));
}
