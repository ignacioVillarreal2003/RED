import { Component, computed, signal } from '@angular/core';

interface C { n: string; h: [string, string, string]; t: string; a: number; x: string }
export const VERDICTS = ['Está bien. Hay que buscar en otro lado.', 'No le contestó ningún servidor DHCP.', 'Le contestó otro servidor DHCP.', 'Alguien escribió la dirección a mano.', 'Conserva los datos de otra red.'];
const L = '10.63.11.1';
export const LEASES: C[] = [
  { n: 'PC de Ana', h: ['10.63.11.52 /24', L, 'sí'], t: '10.63.11.52', a: 0, x: 'La dirección, la red y la puerta de enlace coinciden con lo que entregó el router. Si no navega, el problema está más lejos.' },
  { n: 'PC de Leo', h: ['169.254.40.7 /16', 'ninguna', 'sí'], t: 'sin entrada', a: 1, x: 'La dirección 169.254 la eligió el propio equipo, al no recibir respuesta. Revisa el enlace, la VLAN y si quedan direcciones. Después, ipconfig /renew.' },
  { n: 'Portátil de Musa', h: ['192.168.0.14 /24', '192.168.0.1', 'sí'], t: 'sin entrada', a: 2, x: 'Usa DHCP y recibió datos de una red que no es esta. Alguien conectó un router doméstico. ipconfig /all muestra la dirección de ese servidor.' },
  { n: 'Impresora', h: ['10.63.11.60 /24', L, 'no'], t: '10.63.11.60, a nombre de un teléfono', a: 3, x: 'Dos equipos con la misma dirección: el router entregó una que ya estaba escrita en la impresora. Conviene reservarla en el router, no escribirla en el equipo.' },
  { n: 'Portátil de Halimah', h: ['10.50.11.33 /24', '10.50.11.1', 'no'], t: 'sin entrada', a: 4, x: 'Es una dirección de la sede, y DHCP está desactivado. Allí funcionaba. Vuelve a obtener la dirección automáticamente.' },
];
/** Comparar lo que dice el equipo con lo que anotó el router. */
@Component({
  selector: 'lab-lease-match',
  template: `<div class="lab"><div class="row" role="group" aria-label="Equipo">@for (c of LEASES; track c.n; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="k() === i" (click)="k.set(i); p.set(-1)">{{ c.n }}</button> }</div>
    <div class="g"><section><h4>Lo que dice el equipo</h4><dl><dt>Dirección</dt><dd class="num">{{ c().h[0] }}</dd><dt>Puerta de enlace</dt><dd class="num">{{ c().h[1] }}</dd><dt>DHCP activado</dt><dd class="num">{{ c().h[2] }}</dd></dl></section>
      <section><h4>Lo que anotó el router</h4><dl><dt>Su dirección en la LAN</dt><dd class="num">${L} /24</dd><dt>Entrada para este equipo</dt><dd class="num">{{ c().t }}</dd></dl></section></div>
    <div class="v" role="group" aria-label="Qué ocurre">@for (v of VERDICTS; track v; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="p() === i" (click)="p.set(i)">{{ v }}</button> }</div>
    <p class="say" aria-live="polite">@if (p() < 0) { Compara los dos lados y elige. } @else if (p() === c().a) { <strong class="ok">Eso es.</strong>&ngsp;{{ c().x }} } @else { <strong class="bad">No encaja.</strong>&ngsp;Mira si la red es la misma, si usa DHCP y si el router lo tiene anotado. }</p></div>`,
  styles: `.g{display:grid;grid-template-columns:1fr 1fr;gap:.8rem;margin:1.1rem 0}section{border:1px solid var(--line);border-radius:12px;background:var(--bg);padding:.9rem 1rem}h4{margin:0 0 .5rem!important}dl{margin:0!important}dt{font-size:.93rem;color:var(--ink-2);font-weight:400}dd{margin:0 0 .45rem!important;font-weight:600;overflow-wrap:anywhere}.v{display:grid;gap:.4rem}.v .btn{text-align:left}.say{min-height:7.5rem;margin-top:1rem!important}.ok{color:var(--ok)}.bad{color:var(--bad)}@media(max-width:600px){.g{grid-template-columns:1fr}}`,
})
export class LeaseMatchLab {
  protected readonly LEASES = LEASES; protected readonly VERDICTS = VERDICTS;
  protected readonly k = signal(0); protected readonly p = signal(-1); protected readonly c = computed(() => LEASES[this.k()]);
}
