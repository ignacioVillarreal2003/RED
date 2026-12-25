import { Component, computed, signal } from '@angular/core';

const I = ['192.168.1', '192.168.0', '10.0.0'];
const O = [{ n: 'El proveedor, pública', ip: '192.150.45.3' }, { n: 'El proveedor, compartida', ip: '100.72.10.8' }, { n: 'Otro router de la casa', ip: '192.168.1.20' }, { n: 'Nadie', ip: '' }];
/** Las dos caras de un router doméstico y qué pasa según la dirección externa. */
@Component({
  selector: 'lab-border',
  template: `<div class="lab"><p class="q">¿Quién le da la dirección externa?</p><div class="row" role="group" aria-label="Origen de la dirección externa">@for (o of O; track o.n; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="w() === i" (click)="w.set(i)">{{ o.n }}</button> }</div>
    <p class="q">Red interna</p><div class="row" role="group" aria-label="Red interna">@for (n of I; track n; let i = $index) { <button class="btn num" type="button" [attr.aria-pressed]="l() === i" (click)="l.set(i)">{{ n }}.0/24</button> }</div>
    <div class="b"><section class="out"><h4>Afuera</h4><p>El router es <b>cliente</b> DHCP</p><p class="num big">{{ O[w()].ip || 'Sin dirección' }}</p></section><div class="wall" [class.bad]="r().bad"><span>Router</span></div>
      <section><h4>Adentro</h4><p>El router es <b>servidor</b> DHCP</p><p class="num big">{{ I[l()] }}.1</p><ul>@for (c of [2, 3, 4]; track c) { <li class="num">{{ I[l()] }}.{{ c }}</li> }</ul></section></div>
    <ul class="ck">@for (c of r().c; track c[0]) { <li><b [class]="c[1] ? 'ok' : 'bad'">{{ c[1] ? 'Sí' : 'No' }}</b> {{ c[0] }}</li> }</ul>
    <p class="say" aria-live="polite"><strong [class]="r().bad ? 'bad' : 'ok'">{{ r().t }}</strong> {{ r().m }}</p></div>`,
  styles: `.q{margin:.2rem 0 .5rem!important;font-weight:600}.row+.q{margin-top:1rem!important}.b{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);margin:1.2rem 0;border:2px solid var(--line);border-radius:14px;overflow:hidden}section{background:var(--bg);padding:1rem;min-width:0}h4{margin:0!important;font-size:1.05rem}section p{margin:.2rem 0!important}section .big{font-size:1.15rem;font-weight:700;margin-top:.5rem!important}.out{background:var(--soft)}.wall{background:var(--acc);color:var(--bg);display:grid;place-items:center;padding:0 .6rem;font-weight:650}.wall.bad{background:var(--bad)}.wall span{writing-mode:vertical-rl}ul{list-style:none;padding:0!important;margin:.6rem 0 0!important}ul li{margin:0!important;padding:.15rem 0!important}ul li::before{content:none!important}.ck{display:flex;flex-wrap:wrap;gap:.2rem 1.6rem;margin:0 0 1rem!important}.ok{color:var(--ok)}.ck .bad,.say .bad{color:var(--bad)}@media(max-width:560px){.b{grid-template-columns:minmax(0,1fr)}.wall{padding:.4rem}.wall span{writing-mode:initial}}`,
})
export class BorderLab {
  protected readonly I = I; protected readonly O = O;
  protected readonly w = signal(0);
  protected readonly l = signal(0);
  protected readonly r = computed(() => {
    const w = this.w(), c = (a: boolean, b: boolean, d: boolean): [string, boolean][] => [['Los equipos se ven entre sí', a], ['Se puede navegar', b], ['Abrir un puerto alcanza para recibir conexiones', d]];
    if (w === 0) return { bad: false, c: c(true, true, true), t: 'El caso de la figura del curso.', m: 'Los tres clientes comparten 192.150.45.3 hacia Internet. Los sitios solo ven esa dirección.' };
    if (w === 1) return { bad: false, c: c(true, true, false), t: 'También funciona.', m: 'La dirección no es pública: el proveedor la usa por dentro y hace una segunda traducción de su lado. Desde Internet no se puede llegar a tu router, aunque abras un puerto.' };
    if (w === 3) return { bad: true, c: c(true, false, false), t: 'Hay red, pero no Internet.', m: 'La red interna no depende del proveedor. Puedes imprimir o pasar archivos aunque el servicio esté cortado.' };
    if (this.l() === 0) return { bad: true, c: c(true, false, false), t: 'Los dos lados son la misma red.', m: 'El router tiene 192.168.1.0/24 adentro y también afuera. No puede hacer de límite entre dos redes que se llaman igual. Cambia la red interna.' };
    return { bad: false, c: c(true, true, false), t: 'Funciona, con doble NAT.', m: 'Este router traduce, y el que está delante vuelve a traducir. Para recibir una conexión hay que abrir el puerto en los dos.' };
  });
}
