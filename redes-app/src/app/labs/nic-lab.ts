import { Component, computed, signal } from '@angular/core';

const H = [{ n: 'H2', m: '22-22-22' }, { n: 'H3', m: '33-33-33' }, { n: 'H4', m: '44-44-44' }, { n: 'Router', m: 'bb-bb-bb' }];
/** Una trama puede llegar a una NIC y aun así ser descartada. */
@Component({
  selector: 'lab-nic',
  template: `<div class="lab"><p class="q">H1 envía una trama con esta MAC de destino</p><div class="row" role="group" aria-label="MAC de destino"><button class="btn" type="button" [attr.aria-pressed]="d() === 0" (click)="d.set(0)"><span class="num">44-44-44</span>, la de H4</button><button class="btn" type="button" [attr.aria-pressed]="d() === 1" (click)="d.set(1)"><span class="num">FF-FF-FF</span>, difusión</button></div>
    <label class="check"><input type="checkbox" [checked]="kn()" (change)="kn.set(!kn())">El switch ya sabe en qué puerto está H4</label>
    <ul>@for (h of st(); track h.n) { <li [class.ok]="h.s === 2" [class.no]="h.s === 0"><b>{{ h.n }}</b><span class="num">{{ h.m }}</span><em>{{ S[h.s] }}</em></li> }</ul>
    <p class="say" aria-live="polite"><strong>{{ msg()[0] }}</strong> {{ msg()[1] }}</p></div>`,
  styles: `.q{margin:0 0 .5rem!important;font-weight:600}.check{margin-top:.9rem}ul{list-style:none;padding:0!important;margin:1rem 0!important;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.6rem}li{margin:0!important;padding:.8rem!important;border:2px solid var(--line);background:var(--bg);border-radius:12px;display:grid;line-height:1.4;align-content:start}li::before{content:none!important}li .num{font-size:.88rem;color:var(--ink-2)}em{font-style:normal;margin-top:.4rem;font-size:.95rem}.ok{border-color:var(--ok)}.ok em{color:var(--ok);font-weight:650}.no{border-style:dashed}.no em{color:var(--ink-2)}@media(max-width:680px){ul{grid-template-columns:repeat(2,minmax(0,1fr))}}`,
})
export class NicLab {
  protected readonly S = ['No le llega', 'Le llega y la descarta', 'La acepta'];
  protected readonly d = signal(0);
  protected readonly kn = signal(true);
  protected readonly st = computed(() => H.map(h => ({ ...h, s: this.d() === 1 || h.n === 'H4' ? 2 : this.kn() ? 0 : 1 })));
  protected readonly msg = computed(() => this.d() === 1 ? ['La aceptan todos.', 'Una difusión sale por todos los puertos, aunque el switch conozca cada equipo. El router también la acepta, pero no la pasa a otra red.']
    : this.kn() ? ['Solo la recibe H4.', 'El switch la envía por un único puerto. Los demás no se enteran.']
    : ['Llega a todos, la acepta uno.', 'Como no conoce el puerto, el switch la inunda. En cada equipo, la NIC compara la MAC de destino con la suya y descarta lo que no le corresponde.']);
}
