import { Component, computed, signal } from '@angular/core';

type K = 'sig' | 'band' | 'ssid' | 'key' | 'dhcp';
const OPTS: [K, string][] = [['sig', 'Llega buena señal'], ['band', 'El equipo admite la banda del punto de acceso'], ['ssid', 'El nombre guardado coincide'], ['key', 'La contraseña coincide'], ['dhcp', 'Quedan direcciones para entregar']];
const STAGES: { n: string; ok: string; no: (s: Record<K, boolean>) => string | null; see: string }[] = [
  { n: 'Encontrar la red', ok: 'El equipo oye los anuncios del punto de acceso.', no: s => (!s.band ? 'El punto de acceso habla en 5 GHz y este equipo solo escucha en 2.4 GHz.' : !s.sig ? 'La señal llega demasiado débil.' : !s.ssid ? 'Busca un nombre que nadie anuncia. Una mayúscula distinta ya es otra red.' : null), see: '«No se encuentra la red»' },
  { n: 'Asociarse', ok: 'El punto de acceso lo acepta en su lista. Todavía no se comprobó la contraseña.', no: () => null, see: '' },
  { n: 'Demostrar la clave', ok: 'Los dos prueban que conocen la contraseña, sin enviarla.', no: s => (s.key ? null : 'Las cuentas no coinciden y el punto de acceso lo desconecta.'), see: '«Contraseña incorrecta», o un ciclo de conectando y desconectando' },
  { n: 'Recibir una dirección', ok: 'DHCP le entrega dirección, puerta de enlace y DNS.', no: s => (s.dhcp ? null : 'Hay enlace por el aire y nadie contesta el pedido de dirección.'), see: '«Conectado, sin Internet», con una dirección 169.254' },
];
/** Dónde se detiene la conexión, o -1 si se completa. */
export const stopAt = (s: Record<K, boolean>) => STAGES.findIndex(x => x.no(s) !== null);
/** Las etapas de una conexión Wi-Fi y lo que ve el usuario en cada falla. */
@Component({
  selector: 'lab-wifi-stop',
  template: `<div class="lab"><div class="c">@for (o of OPTS; track o[0]) { <label class="check"><input type="checkbox" [checked]="s()[o[0]]" (change)="flip(o[0])">{{ o[1] }}</label> }</div>
    <ol>@for (x of STAGES; track x.n; let i = $index) { <li [class.ok]="at() < 0 || i < at()" [class.no]="i === at()" [class.off]="at() >= 0 && i > at()"><b>{{ i + 1 }}. {{ x.n }}</b><span>{{ i === at() ? x.no(s()) : at() >= 0 && i > at() ? 'No llega a esta etapa.' : x.ok }}</span></li> }</ol>
    <p class="say" aria-live="polite">@if (at() < 0) { <strong>Conectado.</strong>&ngsp;Lo que falle desde aquí ya no es del Wi-Fi. } @else { El usuario ve algo como: <strong>{{ STAGES[at()].see }}</strong>. }</p></div>`,
  styles: `.c{display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:0 1rem}ol{list-style:none;padding:0!important;margin:1rem 0!important;display:grid;gap:.45rem}li{margin:0!important;padding:.65rem .9rem!important;display:grid;grid-template-columns:15rem 1fr;gap:.2rem 1rem;border-left:6px solid var(--line);background:var(--bg);border-radius:6px}li.ok{border-color:var(--ok);color:inherit}li.no{border-color:var(--bad)}li.off{color:var(--ink-2)}.say{min-height:4.6rem}@media(max-width:680px){li{grid-template-columns:1fr}}`,
})
export class WifiStopLab {
  protected readonly OPTS = OPTS; protected readonly STAGES = STAGES;
  protected readonly s = signal<Record<K, boolean>>({ sig: true, band: true, ssid: true, key: false, dhcp: true });
  protected readonly at = computed(() => stopAt(this.s()));
  protected flip(k: K) { this.s.update(s => ({ ...s, [k]: !s[k] })); }
}
