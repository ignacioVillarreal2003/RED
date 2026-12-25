import { Component, computed, signal } from '@angular/core';
import { Player } from '../ui/player';

const S = [
  { n: 'Descubrimiento', by: 0, from: '0.0.0.0', to: '255.255.255.255', c: ['Mi MAC es 5C:26:0A:24:2A:60', '¿Hay algún servidor DHCP?'], d: 'El cliente no tiene dirección, así que firma con 0.0.0.0. Tampoco sabe a quién preguntar, y por eso les pregunta a todos.' },
  { n: 'Oferta', by: 1, from: '192.168.1.1', to: '255.255.255.255', c: ['Dirección: 192.168.1.15', 'Máscara: 255.255.255.0', 'Puerta de enlace: 192.168.1.1', 'Duración: 24 horas'], d: 'El servidor aparta una dirección libre y la propone. Es solo una propuesta.' },
  { n: 'Solicitud', by: 0, from: '0.0.0.0', to: '255.255.255.255', c: ['Quiero la 192.168.1.15', 'del servidor 192.168.1.1'], d: 'El cliente todavía no la usa: sigue firmando con 0.0.0.0. Responde a la vista de todos y nombra al servidor elegido.' },
  { n: 'Reconocimiento', by: 1, from: '192.168.1.1', to: '255.255.255.255', c: ['La 192.168.1.15 es tuya', 'durante 24 horas'], d: 'El servidor anota la dirección junto a la MAC. Recién ahora el cliente la configura y puede usar la red.' },
];
const X = ['El segundo servidor también escucha la pregunta.', 'El segundo servidor ofrece otra dirección, la 192.168.1.200. El cliente suele quedarse con la primera oferta que llega.', 'El segundo servidor lee que eligieron a otro y recupera la dirección que había apartado.', 'El segundo servidor no hace nada más.'];
/** Los cuatro mensajes, con sus direcciones y uno o dos servidores. */
@Component({
  selector: 'lab-dora',
  imports: [Player],
  template: `<div class="lab"><label class="check"><input type="checkbox" [checked]="two()" (change)="two.set(!two())">Hay un segundo servidor en la red</label>
    <ol class="p">@for (s of S; track s.n; let i = $index) { <li><button type="button" [class.past]="i < at()" [attr.aria-pressed]="i === at()" (click)="at.set(i)"><b class="num">{{ i + 1 }}</b>{{ s.n }}</button></li> }</ol>
    <div class="w" [class.three]="two()">@for (e of who(); track e.n) { <div [class.tx]="e.tx" [class.rx]="e.rx"><b>{{ e.n }}</b><span>{{ e.tx ? 'Envía' : e.rx ? 'Recibe' : 'En espera' }}</span><span class="num">{{ e.a }}</span></div> }</div>
    <div class="m"><p><span>De</span><b class="num">{{ c().from }}</b></p><p><span>Para</span><b class="num">{{ c().to }}</b></p><p class="t">@for (l of c().c; track l) { <span>{{ l }}</span> }</p></div>
    <app-player [total]="4" [(at)]="at" [delay]="3600" />
    <p class="say" aria-live="polite"><strong>{{ c().n }}.</strong> {{ c().d }}@if (two()) { {{ ' ' + X[at()] }} }</p></div>`,
  styles: `.p{list-style:none;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.4rem;padding:0!important;margin:.8rem 0 1rem!important}.p li{margin:0!important;padding:0!important}.p li::before{content:none!important}.p button{width:100%;height:100%;text-align:left;border:0;border-top:4px solid var(--line);background:none;padding:.5rem 0;font-weight:600;line-height:1.25}.p b{display:block;color:var(--ink-2)}.p .past{border-color:var(--acc)}.p [aria-pressed='true']{border-color:var(--acc);color:var(--acc)}
    .w{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.6rem}.w.three{grid-template-columns:repeat(3,minmax(0,1fr))}.w div{background:var(--bg);border:2px solid var(--line);border-radius:10px;padding:.7rem .8rem;display:grid;line-height:1.4;align-content:start}.w span{font-size:.92rem;color:var(--ink-2)}.w .tx{border-color:var(--acc)}.w .rx{border-color:var(--p2);border-style:dashed}
    .m{background:var(--tint);border-radius:10px;padding:.8rem 1rem;margin:.8rem 0 1rem;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.5rem 1rem;min-height:12.6rem;align-content:start}.m p{display:grid;line-height:1.4}.m p>span{color:var(--ink-2)}.m .t{grid-column:1/-1;border-top:1px solid var(--line);padding-top:.6rem}.m .t span{color:var(--ink)}
    @media(max-width:560px){.p{grid-template-columns:repeat(2,minmax(0,1fr))}.w.three{grid-template-columns:minmax(0,1fr)}.w.three div{padding:.45rem .8rem}.m{grid-template-columns:minmax(0,1fr);min-height:15rem}}@media(max-width:360px){.w{grid-template-columns:minmax(0,1fr)}}`,
})
export class DoraLab {
  protected readonly S = S;
  protected readonly X = X;
  protected readonly at = signal(0);
  protected readonly two = signal(false);
  protected readonly c = computed(() => S[this.at()]);
  protected readonly who = computed(() => {
    const i = this.at(), cli = S[i].by === 0, a = [{ n: 'Cliente', tx: cli, rx: !cli, a: i === 3 ? '192.168.1.15' : 'Sin dirección' }, { n: 'Servidor', tx: !cli, rx: cli, a: '192.168.1.1' }];
    return this.two() ? [...a, { n: 'Servidor 2', tx: i === 1, rx: cli, a: '192.168.1.2' }] : a;
  });
}
