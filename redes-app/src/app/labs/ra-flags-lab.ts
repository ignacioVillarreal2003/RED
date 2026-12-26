import { Component, computed, signal } from '@angular/core';

export interface Got { m: string; ip: string; dns: string; x: string; bad?: boolean }
/** Resultado de un anuncio según sus indicadores. `a`: armar la dirección; `o`: pedir otros datos; `m`: pedir la dirección. */
export function flags(a: boolean, o: boolean, m: boolean, srv: boolean): Got {
  const own = 'La arma el equipo (SLAAC)', given = 'La entrega el servidor DHCPv6', none = 'Ninguna: solo fe80', inRa = 'Del anuncio, si el router lo incluye';
  if (!srv && (m || (a && o))) return { m: a ? 'El anuncio promete algo que no existe' : 'Sin dirección', ip: a ? own : none, dns: inRa, bad: true, x: a ? 'El equipo tiene dirección y puerta de enlace, pero nadie contesta por DHCPv6. Si el DNS solo estaba ahí, no resuelve nombres.' : 'El anuncio manda a pedir la dirección y no hay a quién. Es la misma falla que un servidor DHCP apagado en IPv4.' };
  if (a && m) return { m: 'Los dos a la vez', ip: 'Dos: una armada y otra entregada', dns: 'Del servidor DHCPv6', x: 'A y M no se excluyen. Es el resultado de activar M y olvidar A, que viene activado. El servidor conoce una de las direcciones, y el equipo quizá salga con la otra.' };
  if (m) return { m: 'Método 3: DHCPv6 con estado', ip: given, dns: 'Del servidor DHCPv6', x: 'El servidor lleva la lista de quién tiene qué dirección. La puerta de enlace sigue llegando por el anuncio: DHCPv6 no la incluye.' };
  if (a && o) return { m: 'Método 2: SLAAC y DHCPv6 sin estado', ip: own, dns: 'Del servidor DHCPv6', x: 'El servidor entrega los mismos datos a todos y no anota a nadie. Por eso se llama «sin estado».' };
  if (a) return { m: 'Método 1: solo SLAAC', ip: own, dns: inRa, x: 'No hace falta ningún servidor. Es lo que hace un router Cisco si no cambias nada.' };
  return { m: 'Sin dirección automática', ip: none, dns: o && srv ? 'Del servidor DHCPv6' : inRa, bad: true, x: 'El anuncio informa la salida, pero no permite armar una dirección ni dice dónde pedirla. Sirve en redes donde todo se escribe a mano.' };
}
/** Los tres indicadores del anuncio de router y lo que obtiene el equipo. */
@Component({
  selector: 'lab-ra-flags',
  template: `<div class="lab"><p class="h">Indicadores del anuncio de R1</p>
    <label class="check"><input type="checkbox" [checked]="a()" (change)="a.set(!a())"><span><b class="num">A</b> «Arma tu dirección con este prefijo.»</span></label>
    <label class="check"><input type="checkbox" [checked]="o()" (change)="o.set(!o())"><span><b class="num">O</b> «Pide otros datos por DHCPv6.»</span></label>
    <label class="check"><input type="checkbox" [checked]="m()" (change)="m.set(!m())"><span><b class="num">M</b> «Pide tu dirección por DHCPv6.»</span></label>
    <label class="check s"><input type="checkbox" [checked]="srv()" (change)="srv.set(!srv())"><span>Hay un servidor DHCPv6 en la red</span></label>
    <div class="row" role="group" aria-label="Métodos">@for (p of P; track p[0]) { <button class="btn" type="button" (click)="a.set(p[1]); o.set(p[2]); m.set(p[3]); srv.set(p[4])">{{ p[0] }}</button> }</div>
    <h4 [class.bad]="r().bad">{{ r().m }}</h4>
    <ul><li><span>Dirección global</span><b>{{ r().ip }}</b></li><li><span>Puerta de enlace</span><b>Del anuncio: fe80::1</b></li><li><span>Servidor DNS</span><b>{{ r().dns }}</b></li></ul>
    <p class="say" aria-live="polite">{{ r().x }}</p></div>`,
  styles: `.h{font-weight:600}.check{padding:.2rem 0}.check b{color:var(--acc);margin-right:.3rem}.s{border-top:1px solid var(--line);margin-top:.5rem;padding-top:.6rem}.row{margin-top:.8rem}h4{margin:1.2rem 0 .5rem!important;font-size:1.1rem}h4.bad{color:var(--bad)}ul{list-style:none;padding:0!important;margin:0!important;display:grid;gap:.4rem}li{margin:0!important;padding:.6rem .85rem!important;border:1px solid var(--line);border-radius:10px;background:var(--bg);display:grid;grid-template-columns:10rem 1fr;gap:0 1rem}li span{color:var(--ink-2)}.say{min-height:6rem}@media(max-width:680px){li{grid-template-columns:1fr}}`,
})
export class RaFlagsLab {
  protected readonly P: [string, boolean, boolean, boolean, boolean][] = [['Método 1', true, false, false, false], ['Método 2', true, true, false, true], ['Método 3', false, false, true, true]];
  protected readonly a = signal(true); protected readonly o = signal(false); protected readonly m = signal(false); protected readonly srv = signal(false);
  protected readonly r = computed(() => flags(this.a(), this.o(), this.m(), this.srv()));
}
