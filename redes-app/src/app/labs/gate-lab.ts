import { Component, computed, signal } from '@angular/core';

const H = [{ n: 'Administración de redes', ip: '192.168.1.15', x: 1, mac: '00-00-5E-00-53-01' }, { n: 'Contabilidad', ip: '192.168.2.20', x: 2, mac: '00-00-5E-00-53-02' }];
const D = [{ n: 'Un compañero de Administración', ip: '192.168.1.40', mac: '00-00-5E-00-53-40' }, { n: 'Una PC de Contabilidad', ip: '192.168.2.40', mac: '00-00-5E-00-53-41' }, { n: 'Un servidor de Internet', ip: '210.100.5.5', mac: '' }];
const net = (s: string) => s.split('.').slice(0, 3).join('.') + '.0';
/** La decisión de un host ante cada envío: AND, comparación y ARP. */
@Component({
  selector: 'lab-gate',
  template: `<div class="lab"><p class="q">¿Quién envía?</p><div class="row" role="group" aria-label="Quién envía">@for (x of H; track x.n; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="h() === i" (click)="h.set(i)">{{ x.n }}</button> }</div>
    <p class="q">¿A quién?</p><div class="row" role="group" aria-label="Destino">@for (x of D; track x.n; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="d() === i" (click)="d.set(i)">{{ x.n }}</button> }</div>
    <label class="field gw"><span>Puerta de enlace configurada</span><select class="num" (change)="g.set(+$any($event.target).value)">@for (x of gws(); track $index; let i = $index) { <option [value]="i" [selected]="g() === i">{{ x || 'Ninguna' }}</option> }</select></label>
    <div class="cmp">@for (r of rows(); track r.t) { <section><h4>{{ r.t }}</h4><p class="num">{{ r.ip }}</p><p class="num m"><i>AND</i> 255.255.255.0</p><p class="num n" [class.ok]="same()" [class.dif]="!same()">{{ r.net }}</p></section> }</div>
    <p class="v">{{ same() ? 'Las dos redes son iguales: es un vecino.' : 'Las redes son distintas: hay que pasar por el router.' }}</p>
    <dl><div><dt>La consulta ARP pregunta por</dt><dd class="num">{{ r().arp }}</dd></div><div><dt>IP de destino, en el paquete</dt><dd class="num">{{ D[d()].ip }}</dd></div><div><dt>MAC de destino, en la trama</dt><dd class="num" [class.bad]="!r().ok">{{ r().mac }}</dd></div></dl>
    <p class="say" aria-live="polite"><strong [class]="r().ok ? 'ok' : 'bad'">{{ r().t }}</strong> {{ r().m }}</p></div>`,
  styles: `.q{margin:.2rem 0 .5rem!important;font-weight:600}.row+.q{margin-top:1rem!important}.gw{margin:1.1rem 0;max-width:22rem}.cmp{display:grid;grid-template-columns:1fr 1fr;gap:.7rem}section{background:var(--bg);border-radius:10px;padding:.8rem 1rem;min-width:0}h4{margin:0 0 .3rem!important;font-size:1rem}section p{margin:0!important;text-align:right}.m{color:var(--ink-2);border-bottom:2px solid var(--line);padding-bottom:.2rem}.m i{font-style:normal;float:left;font-size:.85em}.n{font-weight:700;padding-top:.2rem}.n.ok{color:var(--ok)}.n.dif{color:var(--acc)}.v{margin:.7rem 0!important;font-weight:600}dl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.6rem;margin:0 0 1rem!important}dl div{background:var(--bg);border-radius:8px;padding:.6rem .8rem}dt{margin:0!important;font-weight:400!important;font-size:.9rem;color:var(--ink-2)}dd{margin:0!important}dd.bad,.say .bad{color:var(--bad)}.say .ok{color:var(--ok)}@media(max-width:680px){dl{grid-template-columns:minmax(0,1fr)}}@media(max-width:480px){.cmp{grid-template-columns:minmax(0,1fr)}}`,
})
export class GateLab {
  protected readonly H = H; protected readonly D = D;
  protected readonly h = signal(0);
  protected readonly d = signal(2);
  protected readonly g = signal(0);
  protected readonly gws = computed(() => { const x = H[this.h()].x; return [`192.168.${x}.1`, `192.168.1${x}.1`, `192.168.${x}.11`, '']; });
  protected readonly rows = computed(() => [H[this.h()], D[this.d()]].map((q, i) => ({ t: i ? 'Destino' : 'Mi dirección', ip: q.ip, net: net(q.ip) })));
  protected readonly same = computed(() => this.rows()[0].net === this.rows()[1].net);
  protected readonly r = computed(() => {
    const d = D[this.d()], g = this.gws()[this.g()], x = H[this.h()].x;
    if (this.same()) return { ok: true, arp: d.ip, mac: d.mac, t: 'Entrega directa.', m: this.g() ? 'La puerta de enlace está mal, pero aquí no interviene. Por eso este error pasa inadvertido hasta que alguien intenta salir.' : 'El mensaje va de un equipo al otro por el switch. El router no participa.' };
    if (this.g() === 0) return { ok: true, arp: g, mac: `00-00-5E-00-53-F${x}`, t: 'Se entrega al router.', m: `La MAC es la de la interfaz ${g}, pero la IP sigue siendo la del destino. Así, el router sabe que el paquete no es para él y lo reenvía.` };
    if (this.g() === 3) return { ok: false, arp: 'Nadie', mac: 'Desconocida', t: 'No hay por dónde salir.', m: 'Sin puerta de enlace, el equipo solo puede hablar con su propia red.' };
    if (this.g() === 1) return { ok: false, arp: 'Fuera de alcance', mac: 'Desconocida', t: 'La puerta está en otra habitación.', m: `${g} no pertenece a la red ${this.rows()[0].net}. ARP solo funciona dentro de la red local, así que no hay forma de encontrarla. Es el error que muestra el video.` };
    return { ok: false, arp: g, mac: 'Sin respuesta', t: 'Nadie contesta.', m: `${g} parece correcta, porque es de la misma red. Pero ningún equipo la usa, y la consulta ARP queda sin respuesta.` };
  });
}
