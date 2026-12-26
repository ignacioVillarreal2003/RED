import { Component, computed, signal } from '@angular/core';

const S = [['¿La trama llegó sana?', 'Recalcula el FCS'], ['¿Es para mí?', 'Compara la MAC de destino'], ['¿El paquete termina aquí?', 'Compara la IP de destino con las suyas'], ['¿Conozco la red?', 'Busca en la tabla de enrutamiento'], ['¿Le queda vida?', 'Resta 1 al TTL'], ['¿Sé la MAC del próximo?', 'Consulta ARP'], ['Arma la trama nueva', 'Y la envía por la interfaz de salida']];
/** `at`: el paso donde se detiene. `icmp`: lo que recibe el emisor. */
const C: { n: string; at: number; t: string; icmp: string; good?: boolean }[] = [
  { n: 'Todo en orden', at: 6, good: true, t: 'Sale hacia el siguiente salto.', icmp: 'Nada. Un reenvío correcto no se avisa.' },
  { n: 'Un bit dañado', at: 0, t: 'La trama se descarta sin abrirla.', icmp: 'Nada. Si los datos viajan con TCP, el emisor nota que falta la confirmación y repite.' },
  { n: 'Trama para otro equipo', at: 1, t: 'R1 la ignora. Llegó hasta aquí porque el switch todavía no sabía dónde estaba su dueño.', icmp: 'Nada. No es un error.' },
  { n: 'Un ping al propio R1', at: 2, good: true, t: 'R1 es el destino. No reenvía: contesta.', icmp: 'La respuesta de eco.' },
  { n: 'Una red desconocida', at: 3, t: 'No hay ninguna coincidencia ni ruta predeterminada. Se descarta.', icmp: '«Red de destino inalcanzable», desde la dirección de R1.' },
  { n: 'TTL en 1', at: 4, t: 'Al restar 1 queda en 0. Se descarta para que no circule para siempre.', icmp: '«Tiempo de vida agotado en tránsito». Es la respuesta que aprovecha tracert.' },
  { n: 'El destino está apagado', at: 5, t: 'La red está conectada, pero nadie contesta la pregunta ARP. Se descarta.', icmp: '«Host de destino inalcanzable», desde la dirección de R1.' },
];
/** Las comprobaciones de un router ante cada paquete y qué ocurre si una falla. */
@Component({
  selector: 'lab-forward',
  template: `<div class="lab"><div class="row" role="group" aria-label="Situación">@for (c of C; track c.n; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="k() === i" (click)="k.set(i)">{{ c.n }}</button> }</div>
    <ol>@for (s of S; track s[0]; let i = $index) { <li [class.done]="i < c().at" [class.stop]="i === c().at && !c().good" [class.end]="i === c().at && c().good" [class.off]="i > c().at"><i aria-hidden="true">{{ i < c().at ? '✓' : i === c().at ? (c().good ? '✓' : '✕') : '' }}</i><b>{{ s[0] }}</b><span>{{ s[1] }}</span></li> }</ol>
    <p class="say" aria-live="polite"><strong [class]="c().good ? 'ok' : 'bad'">{{ c().t }}</strong><br>Qué recibe el emisor: {{ c().icmp }}</p></div>`,
  styles: `ol{list-style:none;padding:0!important;margin:1.1rem 0 0!important;display:grid;gap:.35rem}li{margin:0!important;padding:.5rem .8rem!important;display:grid;grid-template-columns:1.5rem minmax(0,1fr) minmax(0,1.2fr);gap:.2rem .7rem;align-items:center;border:2px solid var(--line);border-radius:10px;background:var(--bg);transition:opacity .2s}i{font-style:normal;font-weight:700}span{color:var(--ink-2);font-size:.95rem}.done i,.end i{color:var(--ok)}.end{border-color:var(--ok)}.stop{border-color:var(--bad)}.stop i{color:var(--bad)}.off{opacity:.42}.say .ok{color:var(--ok)}.say .bad{color:var(--bad)}.say{min-height:7rem}@media(max-width:680px){li{grid-template-columns:1.5rem 1fr}span{grid-column:2}}`,
})
export class ForwardLab {
  protected readonly S = S; protected readonly C = C;
  protected readonly k = signal(0);
  protected readonly c = computed(() => C[this.k()]);
}
