import { Component, computed, signal } from '@angular/core';

const LE: [string, number][] = [['1 hora', 1], ['2 horas', 2], ['8 horas', 8], ['24 horas', 24]];
/** Cuántas direcciones quedan ocupadas a lo largo del día. */
@Component({
  selector: 'lab-pool',
  template: `<div class="lab"><div class="two"><label class="field"><span>Clientes por hora <output>{{ n() }}</output></span><input type="range" min="10" max="100" step="10" [value]="n()" (input)="n.set(+$any($event.target).value)"></label>
      <label class="field"><span>Direcciones en el pool <output>{{ p() }}</output></span><input type="range" min="50" max="250" step="25" [value]="p()" (input)="p.set(+$any($event.target).value)"></label></div>
    <p class="q">Duración del arrendamiento</p><div class="row" role="group" aria-label="Duración del arrendamiento">@for (l of LE; track l[1]) { <button class="btn" type="button" [attr.aria-pressed]="l[1] === h()" (click)="h.set(l[1])">{{ l[0] }}</button> }</div>
    <div class="g" role="img" [attr.aria-label]="'Direcciones ocupadas por hora: ' + b().map(x => x.u).join(', ')">@for (x of b(); track x.t) { <div [class.full]="x.over"><span class="num">{{ x.u }}</span><i [style.height.%]="x.u / 2.5"></i><small class="num">{{ x.t }}</small></div> }</div>
    <p class="say" aria-live="polite"><strong [class]="first() ? 'bad' : 'ok'">{{ first() ? 'Se agotan antes de las ' + first() + '.' : 'Alcanza para todo el día.' }}</strong> {{ first() ? 'Quien llega después no recibe dirección, aunque haya mesas vacías: muchas están a nombre de personas que ya se fueron.' : 'En el peor momento hay ' + max() + ' direcciones ocupadas de ' + p() + '.' }}</p></div>`,
  styles: `.q{margin:1rem 0 .5rem!important;font-weight:600}.g{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:5px;height:190px;margin-top:1.2rem}.g div{display:grid;grid-template-rows:auto 1fr auto;text-align:center;font-size:.8rem;min-width:0}.g i{align-self:end;background:var(--acc);border-radius:4px 4px 0 0;transition:height .3s}.g .full i{background:var(--bad)}.g .full span{color:var(--bad)}.g small{color:var(--ink-2)}.say .ok{color:var(--ok)}.say .bad{color:var(--bad)}@media(max-width:480px){.g{gap:2px}.g div{font-size:.66rem}}@media(max-width:360px){.g div{font-size:.56rem}.g .num{letter-spacing:-.04em}}`,
})
export class PoolLab {
  protected readonly LE = LE;
  protected readonly n = signal(40);
  protected readonly p = signal(200);
  protected readonly h = signal(24);
  /** Estadía de 45 minutos: con una hora de arrendamiento hay una renovación a los 30, y la dirección queda ocupada 90 minutos. */
  protected readonly b = computed(() => { const hold = this.h() === 1 ? 1.5 : this.h(); return Array.from({ length: 12 }, (_, i) => { const need = this.n() * Math.min(i + 1, hold); return { t: 9 + i, u: Math.min(need, this.p()), over: need > this.p() }; }); });
  protected readonly first = computed(() => this.b().find(x => x.over)?.t ?? 0);
  protected readonly max = computed(() => Math.max(...this.b().map(x => x.u)));
}
