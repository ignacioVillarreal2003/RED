import { Component, computed, signal } from '@angular/core';

const T = [['127.0.0.1', 'el propio equipo'], ['10.50.11.30', 'la impresora, en su red'], ['10.50.11.1', 'R1'], ['10.50.100.5', 'un servidor de otra red de la sede'], ['198.51.100.10', 'un sitio de Internet']];
const C: { n: string; mask: string; gw: string; r: number[]; m: string }[] = [
  { n: 'Correcta', mask: '255.255.255.0', gw: '10.50.11.1', r: [1, 1, 1, 1, 1], m: 'La puerta de enlace está en la red de TI, es la dirección de R1 y R1 está encendido. Hacen falta las tres cosas.' },
  { n: 'Vacía', mask: '255.255.255.0', gw: '(sin completar)', r: [1, 1, 1, 0, 0], m: 'R1 responde al ping, porque es un vecino más. Pero TI no sabe que puede pedirle que lleve paquetes a otro lado.' },
  { n: 'Apunta a la impresora', mask: '255.255.255.0', gw: '10.50.11.30', r: [1, 1, 1, 0, 0], m: 'TI hace todo bien: le entrega los paquetes a la impresora. Ella los recibe, ve que no son suyos y los descarta, porque no enruta.' },
  { n: 'Fuera de la red', mask: '255.255.255.0', gw: '10.50.12.1', r: [1, 1, 1, 0, 0], m: 'Para llegar a la puerta habría que salir de la red, y para salir hace falta la puerta. TI pregunta por la MAC de 10.50.12.1 y nadie contesta.' },
  { n: 'Máscara demasiado amplia', mask: '255.255.0.0', gw: '10.50.11.1', r: [1, 1, 1, 0, 1], m: 'La más engañosa. Con esa máscara, 10.50.100.5 parece un vecino, y TI lo busca en su propio cable. Internet funciona. Algunos routers contestan por él, con proxy ARP, y entonces el error ni se nota.' },
  { n: 'Correcta, con R1 apagado', mask: '255.255.255.0', gw: '10.50.11.1', r: [1, 1, 0, 0, 0], m: 'La configuración está bien. Es el único caso de esta lista en el que falla el ping a R1, y por eso esa prueba vale tanto.' },
];
/** Qué pruebas fallan con cada error en la puerta de enlace. */
@Component({
  selector: 'lab-gw-fault',
  template: `<div class="lab"><div class="row" role="group" aria-label="Configuración de TI">@for (c of C; track c.n; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="k() === i" (click)="k.set(i)">{{ c.n }}</button> }</div>
    <dl class="num"><div><dt>Dirección</dt><dd>10.50.11.21</dd></div><div><dt>Máscara</dt><dd [class.bad]="k() === 4">{{ c().mask }}</dd></div><div><dt>Puerta de enlace</dt><dd [class.bad]="k() > 0 && k() < 4">{{ c().gw }}</dd></div></dl>
    <ul>@for (t of T; track t[0]; let i = $index) { <li><span class="num">ping {{ t[0] }}<small>{{ t[1] }}</small></span><b [class]="c().r[i] ? 'ok' : 'bad'">{{ c().r[i] ? 'Responde' : 'Falla' }}</b></li> }</ul>
    <p class="say" aria-live="polite">{{ c().m }}</p></div>`,
  styles: `dl{display:grid;grid-template-columns:repeat(3,1fr);gap:.8rem;margin:1.1rem 0!important}dt{font:500 .93rem var(--sans);color:var(--ink-2);margin:0!important}dd{margin:0!important}ul{list-style:none;padding:0!important;margin:0!important;display:grid;gap:.4rem}li{margin:0!important;padding:.5rem .8rem!important;display:flex;justify-content:space-between;align-items:center;gap:1rem;border:1px solid var(--line);border-radius:10px;background:var(--bg)}small{display:block;font:400 .93rem var(--sans);color:var(--ink-2)}.say{min-height:7rem}@media(max-width:680px){dl{grid-template-columns:1fr;gap:.4rem}dl div{display:flex;justify-content:space-between;gap:1rem}}`,
})
export class GwFaultLab {
  protected readonly T = T; protected readonly C = C;
  protected readonly k = signal(0);
  protected readonly c = computed(() => C[this.k()]);
}
