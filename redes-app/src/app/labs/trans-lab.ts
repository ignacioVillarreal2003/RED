import { Component, computed, signal } from '@angular/core';
import { Player } from '../ui/player';

const H = [{ ip: '192.168.1.15', pub: '200.100.58.51' }, { ip: '192.168.2.1', pub: '200.100.58.50' }], W = '210.100.5.5', S = ['Host', 'Router', 'Servidor'];
/** El ejemplo del video: el paquete y la tabla de traducción, paso a paso. */
@Component({
  selector: 'lab-trans',
  imports: [Player],
  template: `<div class="lab"><div class="row" role="group" aria-label="Host que envía">@for (h of H; track h.ip; let i = $index) { <button class="btn num" type="button" [attr.aria-pressed]="k() === i" (click)="k.set(i); at.set(0)">{{ h.ip }}</button> }</div>
    <ol class="st">@for (s of S; track s; let i = $index) { <li [class.now]="pos() === i"><b>{{ s }}</b><span class="num">{{ [H[k()].ip, 'con NAT', W][i] }}</span></li> }</ol>
    <div class="two"><section><h4>El paquete</h4><dl><div><dt>Origen</dt><dd class="num" [class.ch]="at() === 2">{{ pk()[0] }}</dd></div><div><dt>Destino</dt><dd class="num" [class.ch]="at() === 5">{{ pk()[1] }}</dd></div></dl></section>
      <section><h4>Tabla del router</h4><table><thead><tr><th>Privada</th><th>Registrada</th></tr></thead><tbody>@for (r of rows(); track r.ip) { <tr [class.on]="r.ip === H[k()].ip && (at() === 1 || at() === 4)"><td class="num">{{ r.ip }}</td><td class="num">{{ r.pub }}</td></tr> }</tbody></table></section></div>
    <app-player [total]="6" [(at)]="at" [delay]="3200" />
    <p class="say" aria-live="polite"><strong>{{ msg()[0] }}</strong> {{ msg()[1] }}</p></div>`,
  styles: `.st{list-style:none;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.5rem;padding:0!important;margin:1rem 0!important}.st li{margin:0!important;border:2px solid var(--line);background:var(--bg);border-radius:10px;padding:.6rem .7rem;display:grid;line-height:1.35;min-width:0}.st li::before{content:none!important}.st span{font-size:.86rem;color:var(--ink-2)}.st .now{border-color:var(--acc);background:var(--tint)}.two{padding:0;margin-bottom:1rem}section{background:var(--bg);border-radius:12px;padding:.9rem 1rem;min-width:0}h4{margin:0 0 .5rem!important;font-size:1.05rem}dl{margin:0!important;display:grid;gap:.5rem}dt{margin:0!important;font-weight:400!important;font-size:.9rem;color:var(--ink-2)}dd{margin:0!important;font-size:1.12rem}.ch{color:var(--acc);font-weight:700}table{width:100%;border-collapse:collapse;margin:0;min-width:0!important}th,td{text-align:left;padding:.35rem .3rem!important;font-size:.95rem}.on td{background:var(--tint);color:var(--acc);font-weight:650}@media(max-width:760px){.two{grid-template-columns:minmax(0,1fr)}}@media(max-width:360px){.st{grid-template-columns:minmax(0,1fr)}.st li{grid-template-columns:5rem 1fr;align-items:baseline}.st li .num{font-size:.86rem!important}}@media(max-width:400px){.st li{padding:.5rem .4rem}.st span{font-size:.7rem;letter-spacing:-.03em}th,td{font-size:.82rem;padding:.35rem .1rem!important}section{padding:.8rem .7rem}}`,
})
export class TransLab {
  protected readonly H = H; protected readonly W = W; protected readonly S = S;
  protected readonly k = signal(0);
  protected readonly at = signal(0);
  protected readonly pos = computed(() => [0, 1, 1, 2, 1, 0][this.at()]);
  protected readonly rows = computed(() => { const me = H[this.k()], ot = H[1 - this.k()]; return this.at() ? [ot, me] : [ot]; });
  protected readonly pk = computed(() => { const h = H[this.k()], i = this.at(); return i < 2 ? [h.ip, W] : i === 2 ? [h.pub, W] : i < 5 ? [W, h.pub] : [W, h.ip]; });
  protected readonly msg = computed(() => {
    const h = H[this.k()];
    return [
      ['El host envía.', `Escribe su dirección privada, ${h.ip}, como origen. Todavía no hay una línea suya en la tabla.`],
      ['El router anota.', `Le asigna ${h.pub} a ${h.ip} y guarda la pareja en la tabla.`],
      ['Traduce el origen.', `El paquete sale a Internet como si lo hubiera enviado ${h.pub}. El destino no se toca.`],
      ['El servidor responde.', `Invierte las direcciones: ahora el destino es ${h.pub}, la única que conoce.`],
      ['El router busca en la tabla.', `¿Quién tiene asignada ${h.pub}? La línea resaltada dice que es ${h.ip}.`],
      ['Traduce el destino y entrega.', `Repone ${h.ip}. El host recibe la respuesta sin enterarse de que hubo un cambio.`],
    ][this.at()];
  });
}
