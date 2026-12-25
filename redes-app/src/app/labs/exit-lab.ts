import { Component, computed, signal } from '@angular/core';
import { Player } from '../ui/player';

const R = [{ n: 'Red 1', net: '10.0.0.0/8', a: '10.0.0.5', p: '203.0.113.7' }, { n: 'Red 2', net: '172.16.0.0/16', a: '172.16.0.5', p: '198.51.100.7' }, { n: 'Red 3', net: '192.168.0.0/24', a: '192.168.0.5', p: '192.0.2.7' }];
const W = '64.100.0.1', S = ['Host', 'Router', 'Internet', 'Servidor'];
/** Un paquete con origen privado sale a Internet, con y sin NAT. */
@Component({
  selector: 'lab-exit',
  imports: [Player],
  template: `<div class="lab"><div class="row" role="group" aria-label="Red de origen">@for (r of R; track r.n; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="k() === i" (click)="k.set(i); at.set(0)">{{ r.n }}, <span class="num">{{ r.net }}</span></button> }</div>
    <label class="check"><input type="checkbox" [checked]="nat()" (change)="nat.set(!nat()); at.set(0)">El router traduce con NAT</label>
    <ol class="st">@for (s of S; track s; let i = $index) { <li [class.now]="i === pos()" [class.lost]="i === pos() && lost()"><b>{{ s }}</b><span class="num">{{ [R[k()].a, nat() ? R[k()].p : 'sin NAT', '', W][i] }}</span></li> }</ol>
    <dl [class.lost]="lost()"><div><dt>Origen del paquete</dt><dd class="num" [class.ch]="at() === 1 && nat()">{{ pk()[0] }}</dd></div><div><dt>Destino del paquete</dt><dd class="num" [class.ch]="at() === 4">{{ pk()[1] }}</dd></div></dl>
    <app-player [total]="nat() ? 5 : 3" [(at)]="at" [delay]="2800" />
    <p class="say" aria-live="polite"><strong [class.bad]="lost()">{{ msg()[0] }}</strong> {{ msg()[1] }}</p></div>`,
  styles: `.check{margin-top:.8rem}.st{list-style:none;display:grid;grid-template-columns:repeat(4,1fr);gap:.5rem;padding:0!important;margin:1.1rem 0 .8rem!important}.st li{margin:0!important;border:2px solid var(--line);background:var(--bg);border-radius:10px;padding:.7rem;display:grid;line-height:1.35;align-content:start;min-height:4.6rem}.st li::before{content:none!important}.st span{font-size:.88rem;color:var(--ink-2)}.st .now{border-color:var(--acc);background:var(--tint)}.st .lost{border-color:var(--bad);background:var(--bg)}dl{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;margin:0 0 1rem!important}dl div{background:var(--bg);border-radius:8px;padding:.6rem .9rem}dt{margin:0!important;font-weight:400!important;font-size:.93rem;color:var(--ink-2)}dd{margin:0!important;font-size:1.12rem}.ch{color:var(--acc);font-weight:700}.say .bad{color:var(--bad)}@media(max-width:680px){.st{grid-template-columns:1fr 1fr}dd{font-size:.98rem}}@media(max-width:420px){dl{grid-template-columns:1fr}}@media(max-width:420px){.st{grid-template-columns:repeat(2,minmax(0,1fr))}.st li{padding:.6rem .5rem}.st span{font-size:.8rem}}`,
})
export class ExitLab {
  protected readonly R = R; protected readonly W = W; protected readonly S = S;
  protected readonly k = signal(0);
  protected readonly nat = signal(true);
  protected readonly at = signal(0);
  protected readonly lost = computed(() => !this.nat() && this.at() === 2);
  protected readonly pos = computed(() => (this.nat() ? [0, 1, 3, 1, 0] : [0, 1, 2])[this.at()] ?? 0);
  protected readonly pk = computed(() => { const r = R[this.k()], i = this.at(); return !this.nat() || i === 0 ? [r.a, W] : i < 3 ? [r.p, W] : i === 3 ? [W, r.p] : [W, r.a]; });
  protected readonly msg = computed<[string, string]>(() => {
    const r = R[this.k()], i = this.at(), n = this.nat();
    return ((n ? [
      ['Sale del host.', `El origen es ${r.a}, una dirección privada. El destino es público.`],
      ['El router traduce.', `Cambia el origen por ${r.p}, su dirección pública, y anota el cambio.`],
      ['Llega al servidor.', `Para el servidor, quien escribe es ${r.p}. No sabe que existe ${r.a}.`],
      ['Vuelve la respuesta.', `Está dirigida a ${r.p}. El router consulta lo que anotó.`],
      ['Entregada.', `El router repone la dirección privada en el destino, y la respuesta llega a ${r.a}.`],
    ] : [
      ['Sale del host.', `El origen es ${r.a}, una dirección privada. El destino es público.`],
      ['El router no traduce.', 'Pasa el paquete tal como llegó.'],
      ['El proveedor lo descarta.', `Un paquete con origen privado no debe circular por Internet. Aunque llegara, nadie podría responderle: hay miles de redes con un ${r.a}.`],
    ]) as [string, string][])[i] ?? ['', ''];
  });
}
