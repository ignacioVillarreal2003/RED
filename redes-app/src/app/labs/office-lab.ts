import { Component, computed, signal } from '@angular/core';

const R = [{ n: 'Administración de redes', c: 1 }, { n: 'Contabilidad', c: 2 }, { n: 'Ventas', c: 3 }];
/** Llevar una computadora de un departamento a otro, con o sin cambiar su dirección. */
@Component({
  selector: 'lab-office',
  template: `<div class="lab"><div class="d">@for (r of R; track r.c; let i = $index) { <section [class.here]="i === at()"><h4>{{ r.n }}</h4><p class="num net">192.168.{{ r.c }}</p><ul class="num"><li [class.clash]="clash() && i === at()">.10</li><li>.11</li><li>.12</li></ul>
        @if (i === at()) { <div class="me" [class]="st()[0] ? 'me ok_' : 'me bad_'"><b>Tu PC</b><span class="num">192.168.<i>{{ net() }}</i>.{{ host() }}</span></div> } @else { <button class="btn" type="button" (click)="at.set(i)">Llevar aquí</button> }</section> }</div>
    <div class="two"><label class="field"><span>Tercer octeto de tu PC</span><select [value]="net()" (change)="net.set(+$any($event.target).value)">@for (n of [1, 2, 3]; track n) { <option [value]="n" [selected]="n === net()">{{ n }}</option> }</select></label>
      <label class="field"><span>Último octeto de tu PC</span><select [value]="host()" (change)="host.set(+$any($event.target).value)">@for (n of [10, 11, 12, 25, 40]; track n) { <option [value]="n" [selected]="n === host()">{{ n }}</option> }</select></label></div>
    <p class="say" aria-live="polite"><strong [class]="st()[0] ? 'ok' : 'bad'">{{ st()[1] }}</strong> {{ st()[2] }}</p></div>`,
  styles: `.d{display:grid;grid-template-columns:repeat(3,1fr);gap:.7rem;margin-bottom:1.1rem}section{background:var(--bg);border:2px solid var(--line);border-radius:12px;padding:.9rem;display:grid;grid-template-rows:2.6em auto auto 1fr;gap:.5rem;align-content:start}.here{border-color:var(--ink-2)}h4{margin:0!important;font-size:1rem;line-height:1.3}.net{font-size:1.15rem;font-weight:650;color:var(--acc)}ul{list-style:none;display:flex;gap:.4rem;padding:0!important;margin:0!important}li{margin:0!important;border:1px solid var(--line);border-radius:6px;padding:.1rem .45rem;font-size:.95rem}li::before{content:none!important}.clash{border-color:var(--bad);color:var(--bad)}.me{border:2px solid;border-radius:8px;padding:.5rem .6rem;display:grid;line-height:1.35;align-self:end}.me span{font-size:.92rem}.me i{font-style:normal;font-weight:700;text-decoration:underline;text-underline-offset:3px}.ok_{border-color:var(--ok)}.bad_{border-color:var(--bad)}section .btn{align-self:end}.say .ok{color:var(--ok)}.say .bad{color:var(--bad)}@media(max-width:780px){.d{grid-template-columns:1fr}section{grid-template-rows:none}}`,
})
export class OfficeLab {
  protected readonly R = R;
  protected readonly at = signal(2);
  protected readonly net = signal(3);
  protected readonly host = signal(25);
  private readonly fits = computed(() => R[this.at()].c === this.net());
  protected readonly clash = computed(() => this.fits() && this.host() < 13);
  protected readonly st = computed<[boolean, string, string]>(() => {
    const r = R[this.at()];
    if (!this.fits()) return [false, 'No se comunica.', `Estás en ${r.n}, donde todos empiezan con 192.168.${r.c}. Tu PC dice ser de la red 192.168.${this.net()}. Cambia el tercer octeto.`];
    if (this.clash()) return [false, 'Dirección repetida.', `Ya hay un equipo con 192.168.${this.net()}.${this.host()}. Los dos fallarán de a ratos. Cambia el último octeto.`];
    return [true, 'Se comunica.', `La parte de red coincide con la de ${r.n} y el número ${this.host()} está libre.`];
  });
}
