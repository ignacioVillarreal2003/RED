import { Component, computed, signal } from '@angular/core';

export interface B { hw: boolean; flash: boolean; tftpIos: boolean; nv: boolean; tftpCfg: boolean }
export type End = 'falla' | 'ROMMON' | 'asistente' | 'listo';
/** Recorrido del arranque de un router: cada paso, si salió bien, y dónde termina. */
export function boot(b: B): { s: [string, boolean, string][]; end: End } {
  const s: [string, boolean, string][] = [['Prueba de encendido', b.hw, b.hw ? 'La ROM revisa procesador y memorias. Todo responde.' : 'Un componente no responde. El arranque se detiene.']];
  if (!b.hw) return { s, end: 'falla' };
  s.push(['Programa de arranque', true, 'Se carga desde la ROM. Su único trabajo es encontrar el sistema.'], ['Buscar el IOS en la flash', b.flash, b.flash ? 'Encontró la imagen y la copia a la RAM.' : 'No hay una imagen válida.']);
  if (!b.flash) { s.push(['Buscar el IOS en un servidor TFTP', b.tftpIos, b.tftpIos ? 'La descargó por la red.' : 'Ningún servidor la ofrece.']); if (!b.tftpIos) return { s, end: 'ROMMON' }; }
  s.push(['Buscar la configuración en la NVRAM', b.nv, b.nv ? 'Aplica startup-config, línea por línea.' : 'La NVRAM está vacía.']);
  if (!b.nv) { s.push(['Buscar la configuración por la red', b.tftpCfg, b.tftpCfg ? 'Un servidor se la entrega.' : 'Nadie la ofrece.']); if (!b.tftpCfg) return { s, end: 'asistente' }; }
  return { s, end: 'listo' };
}
const K: [keyof B, string][] = [['hw', 'El hardware está sano'], ['flash', 'Hay una imagen en la flash'], ['tftpIos', 'Un servidor TFTP ofrece la imagen'], ['nv', 'Hay configuración en la NVRAM'], ['tftpCfg', 'Un servidor ofrece la configuración']];
const E: Record<End, [string, string]> = {
  falla: ['Sin consola', 'No es un problema de configuración. Hay que revisar o cambiar el equipo.'], ROMMON: ['rommon 1 >', 'El router está vivo y no tiene sistema. Desde aquí se puede copiar una imagen nueva.'],
  asistente: ['Would you like to enter the initial configuration dialog? [yes/no]:', 'Funciona, sin configuración. Se contesta no y se configura con comandos.'], listo: ['R9>', 'Arranque completo. El router ya tiene su nombre y sus direcciones.'],
};
/** Seguir el arranque de un router cuando falta alguna pieza. */
@Component({
  selector: 'lab-boot-path',
  template: `<div class="lab"><div class="c">@for (x of K; track x[0]) { <label class="check"><input type="checkbox" [checked]="b()[x[0]]" (change)="flip(x[0])">{{ x[1] }}</label> }</div>
    <ol>@for (s of r().s; track s[0]) { <li [class.no]="!s[1]"><b>{{ s[0] }}</b><span>{{ s[2] }}</span></li> }</ol>
    <p class="t num">{{ E[r().end][0] }}</p><p class="say" aria-live="polite">{{ E[r().end][1] }}</p></div>`,
  styles: `.c{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:0 1rem;margin-bottom:1rem}ol{list-style:none;padding:0!important;margin:0!important;display:grid;gap:.4rem;min-height:19rem;align-content:start}li{margin:0!important;padding:.55rem .9rem!important;border-left:5px solid var(--ok);border-radius:0 9px 9px 0;background:var(--bg);display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:.1rem 1rem}li.no{border-color:var(--bad)}.t{margin-top:1rem!important;padding:.8rem 1rem;border-radius:10px;background:var(--bg);border:1px solid var(--line);overflow-wrap:anywhere}@media(max-width:680px){li{grid-template-columns:1fr}ol{min-height:27rem}}`,
})
export class BootPathLab {
  protected readonly K = K; protected readonly E = E;
  protected readonly b = signal<B>({ hw: true, flash: true, tftpIos: false, nv: true, tftpCfg: false });
  protected readonly r = computed(() => boot(this.b()));
  protected flip(k: keyof B) { this.b.update(b => ({ ...b, [k]: !b[k] })); }
}
