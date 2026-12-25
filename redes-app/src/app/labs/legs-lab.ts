import { Component, computed, signal } from '@angular/core';

const I = [{ n: 'PC1', ip: '192.168.10.10', m: 'aa-aa-aa' }, { n: 'R1 G0/0/0', ip: '192.168.10.1', m: 'bb-bb-bb' }, { n: 'R1 G0/0/1', ip: '209.165.200.225', m: 'cc-cc-cc' }, { n: 'R2 G0/0/1', ip: '209.165.200.226', m: 'dd-dd-dd' }, { n: 'R2 G0/0/0', ip: '10.1.1.1', m: 'ee-ee-ee' }, { n: 'PC2', ip: '10.1.1.10', m: '55-55-55' }];
const T = ['192.168.10.0/24', '209.165.200.224/30', '10.1.1.0/24'];
/** La topología del curso: las cuatro direcciones en cada tramo, de ida y de vuelta. */
@Component({
  selector: 'lab-legs',
  template: `<div class="lab"><div class="row" role="group" aria-label="Sentido"><button class="btn" type="button" [attr.aria-pressed]="!back()" (click)="back.set(false)">PC1 envía a PC2</button><button class="btn" type="button" [attr.aria-pressed]="back()" (click)="back.set(true)">PC2 responde a PC1</button></div>
    <div class="t" role="group" aria-label="Tramo de la ruta">@for (t of T; track t; let i = $index) { <button type="button" [attr.aria-pressed]="k() === i" (click)="k.set(i)"><span class="num">{{ t }}</span><span class="e"><b [class.on]="k() === i">{{ I[2 * i].n }}<small class="num">{{ I[2 * i].m }}</small></b><i aria-hidden="true">{{ back() ? '←' : '→' }}</i><b [class.on]="k() === i">{{ I[2 * i + 1].n }}<small class="num">{{ I[2 * i + 1].m }}</small></b></span></button> }</div>
    <div class="f"><p>Trama</p><dl><div class="m"><dt>MAC de destino</dt><dd class="num">{{ to().m }}</dd><small>{{ to().n }}</small></div><div class="m"><dt>MAC de origen</dt><dd class="num">{{ from().m }}</dd><small>{{ from().n }}</small></div><div><dt>IPv4 de origen</dt><dd class="num">{{ a().ip }}</dd><small>{{ a().n }}</small></div><div><dt>IPv4 de destino</dt><dd class="num">{{ b().ip }}</dd><small>{{ b().n }}</small></div></dl></div>
    <p class="say" aria-live="polite"><strong>{{ who() }} pregunta por {{ to().ip }}.</strong> {{ why() }}</p></div>`,
  styles: `.t{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.6rem;margin:1rem 0}.t button{border:2px solid var(--line);background:var(--bg);border-radius:12px;padding:.7rem;display:grid;gap:.5rem;text-align:left;min-width:0;line-height:1.3}.t button:hover{border-color:var(--ink-2)}.t [aria-pressed='true']{border-color:var(--acc);background:var(--tint)}.t button>.num{font-size:.8rem;color:var(--ink-2)}.e{display:flex;justify-content:space-between;align-items:center;gap:.3rem}.e b{font-size:.9rem;display:grid;font-weight:600}.e small{font-weight:400;font-size:.78rem;color:var(--ink-2)}.e i{font-style:normal;color:var(--acc);font-size:1.2rem}.f{border:3px solid var(--acc);border-radius:14px;padding:.8rem;margin-bottom:1rem}.f>p{margin:0 0 .5rem!important;font-weight:650}dl{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.5rem;margin:0!important}dl div{background:var(--bg);border-radius:8px;padding:.6rem .7rem;min-width:0}dt{margin:0!important;font-weight:400!important;font-size:.86rem;color:var(--ink-2)}dd{margin:0!important;font-size:.95rem;font-weight:650}.m dd{color:var(--acc)}dl small{color:var(--ink-2);font-size:.84rem}@media(max-width:820px){dl{grid-template-columns:repeat(2,minmax(0,1fr))}.t{grid-template-columns:minmax(0,1fr)}}@media(max-width:360px){dd{font-size:.82rem}dl div{padding:.5rem}}`,
})
export class LegsLab {
  protected readonly I = I; protected readonly T = T;
  protected readonly k = signal(0);
  protected readonly back = signal(false);
  protected readonly from = computed(() => I[2 * this.k() + (this.back() ? 1 : 0)]);
  protected readonly to = computed(() => I[2 * this.k() + (this.back() ? 0 : 1)]);
  protected readonly a = computed(() => (this.back() ? I[5] : I[0]));
  protected readonly b = computed(() => (this.back() ? I[0] : I[5]));
  protected readonly who = computed(() => this.from().n.split(' ')[0]);
  protected readonly why = computed(() => {
    const last = this.to() === this.b(), first = this.from() === this.a();
    if (last) return 'El destino final está en una red conectada a este router. Ahora sí, la MAC es la del propio destinatario.';
    if (first) return 'El destino está en otra red, así que la trama va a su puerta de enlace. En el paquete, en cambio, figura el destino final.';
    return 'Su tabla de rutas indica que ese es el siguiente salto. Las dos MAC son nuevas y ninguna pertenece a las computadoras.';
  });
}
