import { Component, computed, signal } from '@angular/core';

export const PINGS = ['Portátil por Wi-Fi → router', 'PC por cable → router', 'Portátil → PC', 'Router → Internet'];
/** Dónde buscar según las cuatro pruebas. */
export function where([w, c, x, i]: boolean[]): [string, string] {
  if (w && c) {
    if (!x) return ['El paso entre el Wi-Fi y el cable', 'Los dos llegan al router y no se ven entre ellos. Suele ser la red de invitados, el aislamiento de clientes o el firewall de la PC.' + (i ? '' : ' Además falta la salida: resuélvelo aparte.')];
    return i ? ['Nada, hasta aquí', 'La red local y la salida funcionan. Si una página no abre, mira el DNS y después el propio sitio.'] : ['Entre el router y el proveedor', 'Toda la casa funciona por dentro. Revisa la luz de Internet, el módem y la página de estado del router.'];
  }
  if (x) return ['Las pruebas se contradicen', 'La portátil no puede llegar a la PC sin pasar por el router. Tal vez el router no conteste pings. Repite las pruebas.'];
  if (!w && !c) return i ? ['Lo que comparten los dos equipos', 'El router tiene salida y ninguno llega a él. Mira las direcciones: puede que no haya entregado ninguna, o que haya cambiado de red.'] : ['El router', 'Nadie llega y no hay salida. Antes que nada, comprueba que esté encendido y termine de arrancar.'];
  const s = i ? '' : ' También falta la salida a Internet: resuélvelo después.';
  return c ? ['El Wi-Fi', 'El router atiende al equipo con cable. Queda la parte inalámbrica: radio, clave, señal y canal.' + s] : ['El cable de la PC', 'El router atiende al Wi-Fi. Revisa el cable, el puerto y la configuración de esa PC.' + s];
}
/** Dividir una red doméstica con pocas pruebas. */
@Component({
  selector: 'lab-three-pings',
  template: `<div class="lab"><ul>@for (q of PINGS; track q; let i = $index) { <li><b>{{ q }}</b><div class="row" role="group" [attr.aria-label]="q"><button class="btn" type="button" [attr.aria-pressed]="r()[i]" (click)="put(i, true)">Responde</button><button class="btn" type="button" [attr.aria-pressed]="!r()[i]" (click)="put(i, false)">Falla</button></div></li> }</ul>
    <p class="say" aria-live="polite">Busca en: <strong>{{ v()[0] }}.</strong>&ngsp;{{ v()[1] }}</p></div>`,
  styles: `ul{list-style:none;padding:0!important;margin:0!important;display:grid;gap:.45rem}li{margin:0!important;padding:.55rem .9rem!important;border:1px solid var(--line);border-radius:10px;background:var(--bg);display:flex;flex-wrap:wrap;gap:.5rem 1rem;justify-content:space-between;align-items:center}.say{min-height:7rem;margin-top:1rem!important}`,
})
export class ThreePingsLab {
  protected readonly PINGS = PINGS; protected readonly r = signal([false, true, false, true]);
  protected put(i: number, v: boolean) { this.r.update(a => a.map((x, j) => (j === i ? v : x))); }
  protected readonly v = computed(() => where(this.r()));
}
