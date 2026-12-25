import { Component, computed, signal } from '@angular/core';
import { Player } from '../ui/player';

const H = [{ n: 'Tu router', ip: '10.10.10.1', t: '1 ms' }, { n: 'Proveedor', ip: '100.64.0.1', t: '9 ms' }, { n: 'Router silencioso', ip: '', t: '*' }, { n: 'Otra red', ip: '198.51.100.5', t: '21 ms' }, { n: 'Destino', ip: '203.0.113.10', t: '25 ms' }];
/** tracert descubre los routers con un TTL cada vez mayor. */
@Component({
  selector: 'lab-tracert',
  imports: [Player],
  template: `<div class="lab"><div class="row" role="group" aria-label="Situación"><button class="btn" type="button" [attr.aria-pressed]="!cut()" (click)="cut.set(false); at.set(0)">Red normal</button><button class="btn" type="button" [attr.aria-pressed]="cut()" (click)="cut.set(true); at.set(0)">Corte en el proveedor</button></div>
    <ol>@for (h of H; track h.n; let i = $index) { <li [class.on]="i === at() && hit()" [class.past]="i < at()" [class.off]="cut() && i > 1"><b>{{ h.n }}</b><span class="num">{{ h.ip || 'no contesta' }}</span></li> }</ol>
    <pre tabindex="0" aria-label="Salida de tracert">{{ out() }}</pre>
    <app-player [total]="5" [(at)]="at" [delay]="2600" />
    <p class="say" aria-live="polite"><strong [class.bad]="bad()">{{ msg()[0] }}</strong> {{ msg()[1] }}</p></div>`,
  styles: `ol{list-style:none;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:.4rem;padding:0!important;margin:1rem 0!important}li{margin:0!important;border:2px solid var(--line);background:var(--bg);border-radius:10px;padding:.55rem .6rem!important;display:grid;line-height:1.35;align-content:start;min-width:0;overflow-wrap:anywhere}li::before{content:none!important}li b{font-size:.93rem}li span{font-size:.78rem;color:var(--ink-2)}.past{border-color:var(--ink-2)}.on{border-color:var(--acc);background:var(--tint)}.off{border-style:dashed;border-color:var(--bad)}pre{background:var(--bg);border-radius:10px;padding:.9rem 1rem;margin:0 0 1rem!important;font:500 .86rem/1.6 var(--mono);white-space:pre-wrap;min-height:11.5rem}.say .bad{color:var(--bad)}@media(max-width:700px){ol{grid-template-columns:minmax(0,1fr)}li{grid-template-columns:1fr auto;gap:.6rem;align-items:center}}`,
})
export class TracertLab {
  protected readonly H = H;
  protected readonly cut = signal(false);
  protected readonly at = signal(0);
  protected readonly hit = computed(() => !(this.cut() && this.at() > 1));
  protected readonly bad = computed(() => this.cut() && this.at() > 1);
  protected readonly out = computed(() => 'C:\\> tracert 203.0.113.10\n\n' + H.slice(0, this.at() + 1).map((h, i) => { const no = !h.ip || (this.cut() && i > 1); return `  ${i + 1}   ${(no ? '*' : h.t).padEnd(6)} ${no ? 'Tiempo de espera agotado' : h.ip}`; }).join('\n') + (this.at() === 4 && !this.cut() ? '\n\nTraza completa.' : ''));
  protected readonly msg = computed<[string, string]>(() => {
    const i = this.at(), n = i + 1;
    if (this.bad()) return i < 4 ? ['Sin respuesta.', 'Uno solo no prueba nada: podría ser un router que no contesta.'] : ['Todos callan después del segundo.', 'Cuando ya no contesta nadie, el corte suele estar justo después del último que respondió. Aquí, en la red del proveedor.'];
    if (i === 2) return ['Asteriscos, y no pasa nada.', 'Este router reenvía los paquetes, pero no avisa cuando los descarta. Lo importante es que los siguientes contestan.'];
    if (i === 4) return ['Llegó al destino.', 'Contesta el propio equipo buscado y tracert termina.'];
    return [`Un paquete con TTL ${n}.`, `Cada router resta 1 al TTL. Este lo deja en cero, descarta el paquete y avisa. Con ese aviso, tracert descubre su dirección.`];
  });
}
