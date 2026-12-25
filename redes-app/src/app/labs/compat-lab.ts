import { Component, computed, signal } from '@angular/core';

/** Qué dispositivos se conectan según el modo de red del router. */
@Component({
  selector: 'lab-compat',
  template: `<div class="lab"><div class="row" role="group" aria-label="Modo de red">@for (m of M; track m.n) { <button class="btn" type="button" [attr.aria-pressed]="m === s()" (click)="s.set(m)">{{ m.n }}</button> }</div>
    <ul>@for (d of D; track d.n) { <li [class.no]="!ok(d)"><span>{{ d.n }}<small>admite {{ d.s.join(', ') }}</small></span><b [class.ok]="ok(d)">{{ ok(d) ? 'Se conecta con ' + best(d) : 'No se conecta' }}</b></li> }</ul><p class="say" aria-live="polite">{{ msg() }}</p></div>`,
  styles: `ul{list-style:none;padding:0;margin:.8rem 0 0}li{display:flex;justify-content:space-between;gap:1rem;padding:.7rem 0;border-bottom:1px solid var(--line)}li:last-child{border:0}small{display:block;color:var(--ink-2);font-size:.93rem}.no{color:var(--ink-2)}b{text-align:right}`,
})
export class CompatLab {
  protected readonly M = [{ n: 'Solo 802.11n', s: ['n'] }, { n: 'Solo 802.11ac', s: ['ac'] }, { n: 'Mixto', s: ['b', 'g', 'n', 'ac'] }];
  protected readonly D = [{ n: 'Portátil antigua', s: ['b', 'g'] }, { n: 'Impresora', s: ['b', 'g', 'n'] }, { n: 'Teléfono reciente', s: ['g', 'n', 'ac'] }];
  protected readonly s = signal(this.M[1]);
  protected readonly ok = (d: { s: string[] }) => d.s.some(x => this.s().s.includes(x));
  protected readonly best = (d: { s: string[] }) => '802.11' + d.s.filter(x => this.s().s.includes(x)).at(-1);
  protected readonly msg = computed(() => {
    const n = this.D.filter(d => this.ok(d)).length;
    return n === 3 ? 'Se conectan todos, cada uno con el mejor estándar que comparte con el router. El precio es que los equipos lentos ocupan el aire durante más tiempo.' : `Se conectan ${n} de 3. Restringir el modo puede mejorar el rendimiento, pero deja afuera a los equipos que no hablan ese estándar.`;
  });
}
