import { Component, computed, signal } from '@angular/core';
import { ICONS } from '../ui/icons';

const X = [58, 158, 258, 358], N = ['H1', 'H2', 'H3', 'Impresora'], IP = ['.1', '.2', '.3', '.253'];
const M = ['Unidifusión', 'Difusión limitada', 'Difusión dirigida', 'Multidifusión'];
/** El mismo switch con los tres tipos de transmisión. */
@Component({
  selector: 'lab-cast',
  template: `<div class="lab"><div class="row" role="group" aria-label="Tipo de transmisión">@for (m of M; track m; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="k() === i" (click)="k.set(i)">{{ m }}</button> }</div>
    <div class="row opt">@if (k() === 0) { <span>Para</span>@for (i of [1, 2, 3]; track i) { <button class="btn" type="button" [attr.aria-pressed]="to() === i" (click)="to.set(i)">{{ N[i] }}</button> } } @else if (k() === 3) { <span>Suscriptos</span>@for (i of [1, 2, 3]; track i) { <label class="check"><input type="checkbox" [checked]="sub().includes(i)" (change)="flip(i)">{{ N[i] }}</label> } } @else { <span>No hay nada que elegir: va para todos.</span> }</div>
    <svg viewBox="0 0 520 270" role="img" [attr.aria-label]="msg()"><line x1="405" y1="82" x2="455" y2="82" [class]="k() ? 'on' : ''" /><line x1="470" y1="56" x2="470" y2="20" stroke-dasharray="6 5" />
      <rect class="dev" x="15" y="62" width="390" height="40" rx="9" /><text x="210" y="88" text-anchor="middle">Switch</text>
      <g transform="translate(470 82)"><rect class="h" x="-26" y="-26" width="52" height="52" rx="11" /><path transform="translate(-20 -20)" [attr.d]="router" /><text y="46" text-anchor="middle">Router</text>@if (k()) { <text y="66" text-anchor="middle" class="s">Se detiene</text> }</g><text x="456" y="24" text-anchor="end" class="s">Otras redes</text>
      @for (x of X; track x; let i = $index) { <line [attr.x1]="x" y1="102" [attr.x2]="x" y2="162" [class]="i === 0 ? 'src' : got(i) ? 'on' : ''" /><g [attr.transform]="'translate(' + x + ' 188)'"><rect [class]="'h ' + (got(i) === 2 ? 'ok' : '')" x="-26" y="-26" width="52" height="52" rx="11" /><path transform="translate(-20 -20)" [attr.d]="i === 3 ? printer : pc" /><text y="46" text-anchor="middle">{{ N[i] }}</text><text y="66" text-anchor="middle" class="s">{{ i === 0 ? 'Envía' : got(i) === 2 ? 'Procesa' : got(i) ? 'Ignora' : IP[i] }}</text></g> }</svg>
    <dl><div><dt>Origen</dt><dd class="num">172.16.4.1</dd></div><div><dt>Destino</dt><dd class="num">{{ dst() }}</dd></div></dl>
    <p class="say" aria-live="polite">{{ msg() }}</p></div>`,
  styles: `.opt{margin-top:.8rem;min-height:44px}.opt span{font-weight:600}svg{display:block;width:100%;height:auto;margin:.8rem 0}.dev,.h{fill:var(--bg);stroke:var(--ink-2);stroke-width:2}.h.ok{stroke:var(--ok);stroke-width:4}path{fill:none;stroke:var(--ink);stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}line{stroke:var(--line);stroke-width:4}.on{stroke:var(--acc);stroke-width:7}.src{stroke:var(--ink-2);stroke-width:7}text{font-size:15px;font-weight:600}.s{font-weight:400;font-size:14px}dl{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;margin:0 0 1rem!important}dl div{background:var(--bg);border-radius:8px;padding:.6rem .9rem}dt{margin:0!important;font-weight:400!important;font-size:.93rem;color:var(--ink-2)}dd{margin:0!important;font-size:1.12rem}@media(max-width:680px){text{font-size:18px}.s{font-size:17px}dd{font-size:.98rem}}@media(max-width:420px){dl{grid-template-columns:1fr}}`,
})
export class CastLab {
  protected readonly X = X; protected readonly N = N; protected readonly IP = IP; protected readonly M = M;
  protected readonly pc = ICONS.pc; protected readonly printer = ICONS.printer; protected readonly router = ICONS.router;
  protected readonly k = signal(0);
  protected readonly to = signal(3);
  protected readonly sub = signal([1, 2]);
  protected flip(i: number) { this.sub.update(s => s.includes(i) ? s.filter(x => x !== i) : [...s, i]); }
  /** 0: no le llega; 1: llega y lo ignora; 2: lo procesa. */
  protected got(i: number) { const k = this.k(); return !i ? 0 : k === 0 ? (i === this.to() ? 2 : 0) : k === 3 ? (this.sub().includes(i) ? 2 : 1) : 2; }
  protected readonly dst = computed(() => ['172.16.4' + IP[this.to()], '255.255.255.255', '172.16.4.255', '224.10.10.5'][this.k()]);
  protected readonly msg = computed(() => {
    const n = this.sub().length;
    return [`Uno a uno. El switch envía el paquete solo a ${N[this.to()]}.`, 'Uno a todos. El switch lo copia en todos los puertos y cada equipo tiene que procesarlo. El router lo recibe, pero no lo pasa a otras redes.', 'También es para todos, pero nombra a la red: 172.16.4 con el host todo en unos. Dentro de esa misma red, el efecto es igual al de la limitada.', n ? `Uno a un grupo. ${n === 1 ? 'Lo procesa un solo equipo, el que se suscribió' : 'Lo procesan los ' + n + ' equipos suscriptos'}. Un switch sencillo lo copia igual en todos los puertos, y los demás lo ignoran.` : 'Nadie se suscribió. El paquete sale igual y todos lo ignoran.'][this.k()];
  });
}
