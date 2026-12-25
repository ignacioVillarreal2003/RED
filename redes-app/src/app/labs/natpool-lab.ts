import { Component, computed, signal } from '@angular/core';

const M = [{ n: 'Estático', d: 'Cada dirección pública tiene dueño fijo' }, { n: 'Dinámico', d: 'Se toma una libre del grupo' }, { n: 'Con puertos (PAT)', d: 'Todos comparten' }];
/** Cuántos equipos salen a la vez según el tipo de NAT. */
@Component({
  selector: 'lab-natpool',
  template: `<div class="lab"><div class="row" role="group" aria-label="Tipo de NAT">@for (m of M; track m.n; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="t() === i" (click)="t.set(i)">{{ m.n }}</button> }</div>
    <div class="two"><label class="field"><span>Equipos que quieren salir a la vez <output>{{ n() }}</output></span><input type="range" min="1" max="40" [value]="n()" (input)="n.set(+$any($event.target).value)"></label>
      <label class="field"><span>Direcciones públicas <output>{{ p() }}</output></span><input type="range" min="1" max="10" [value]="p()" (input)="p.set(+$any($event.target).value)"></label></div>
    <div class="g" role="img" [attr.aria-label]="up() + ' de ' + n() + ' equipos salen'">@for (c of cells(); track $index) { <i [class.on]="c"></i> }</div>
    <table><thead><tr><th>Adentro</th><th>Afuera</th></tr></thead><tbody>@for (r of rows(); track r[0]) { <tr><td class="num">{{ r[0] }}</td><td class="num" [class.bad]="!r[2]">{{ r[1] }}</td></tr> }</tbody></table>
    <p class="say" aria-live="polite"><strong [class]="up() === n() ? 'ok' : 'bad'">Salen {{ up() }} de {{ n() }}.</strong> {{ msg() }}</p></div>`,
  styles: `.two{padding:0;margin:1rem 0}.g{display:grid;grid-template-columns:repeat(20,minmax(0,1fr));gap:4px;margin-bottom:1rem}i{aspect-ratio:1;border-radius:5px;border:2px solid var(--bad);max-height:32px}.on{background:var(--acc);border-color:var(--acc)}table{width:100%;border-collapse:collapse;margin:0 0 1rem;min-width:0!important}th,td{text-align:left;padding:.35rem .4rem!important;font-size:.97rem}td.bad,.say .bad{color:var(--bad)}.say .ok{color:var(--ok)}@media(max-width:520px){.g{grid-template-columns:repeat(10,minmax(0,1fr))}}@media(max-width:400px){th,td{font-size:.8rem;padding:.35rem .1rem!important}}@media(max-width:360px){td.num{font-size:.7rem;letter-spacing:-.04em}}`,
})
export class NatpoolLab {
  protected readonly M = M;
  protected readonly t = signal(1);
  protected readonly n = signal(12);
  protected readonly p = signal(4);
  protected readonly up = computed(() => (this.t() === 2 ? this.n() : Math.min(this.n(), this.p())));
  protected readonly cells = computed(() => Array.from({ length: this.n() }, (_, i) => i < this.up()));
  protected readonly rows = computed<[string, string, boolean][]>(() => {
    const pat = this.t() === 2, all = Array.from({ length: this.n() }, (_, i): [string, string, boolean] => pat ? [`192.168.1.${10 + i}:${51000 + i * 37}`, `203.0.113.${10 + (i % this.p())}:${40001 + i}`, true] : [`192.168.1.${10 + i}`, i < this.up() ? `203.0.113.${10 + i}` : 'Ninguna libre', i < this.up()]);
    return all.length > 5 ? [...all.slice(0, 4), all[all.length - 1]] : all;
  });
  protected readonly msg = computed(() => {
    const full = this.up() === this.n(), one = this.p() === 1;
    if (this.t() === 2) return one ? 'Una sola dirección alcanza: cada conexión se distingue por su número de puerto. Así funciona una casa.' : 'Con puertos bastaba una dirección. Tener varias sirve cuando hay miles de equipos.';
    if (this.t() === 0) return full ? 'Cada equipo sale siempre con la misma dirección. Es útil para un servidor, pero no ahorra ninguna.' : 'Los equipos sin una dirección asignada no salen, aunque otra esté sin uso en ese momento.';
    return full ? 'Hay una dirección libre para cada uno. Cuando alguien deja de usar la suya, vuelve al grupo.' : 'El grupo está agotado. Los demás esperan a que se libere una dirección.';
  });
}
