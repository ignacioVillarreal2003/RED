import { Component, computed, signal } from '@angular/core';

const OSI: [string, string, string][] = [
  ['Aplicación', 'Protocolos con los que se comunican los programas.', 'El navegador pide una página con HTTP.'],
  ['Presentación', 'Da a los datos una representación común: formato, compresión, cifrado.', 'Una foto en JPEG o un texto en UTF-8 se leen igual en los dos extremos.'],
  ['Sesión', 'Organiza el diálogo y administra el intercambio.', 'Una videollamada mantiene unidos el audio, el video y el chat de la misma reunión.'],
  ['Transporte', 'Segmenta los datos y los reensambla en el destino.', 'TCP y UDP.'],
  ['Red', 'Lleva los datos entre equipos identificados, aunque estén en redes distintas.', 'IP y los routers.'],
  ['Enlace de datos', 'Intercambia tramas entre equipos que comparten un medio.', 'Direcciones MAC y switches.'],
  ['Física', 'Activa la conexión y transmite los bits.', 'Voltajes, luz, ondas de radio, conectores.'],
];
const TCP = [
  { n: 'Aplicación', r: [0, 3], d: 'Reúne tres capas de OSI. En la práctica, un mismo programa se ocupa del contenido, del formato y del diálogo, y las fronteras entre esas tareas no son nítidas.' },
  { n: 'Transporte', r: [3, 4], d: 'Es la misma función en los dos modelos.' },
  { n: 'Internet', r: [4, 5], d: 'Equivale a la capa de red de OSI. Aquí se direccionan y enrutan los mensajes.' },
  { n: 'Acceso a la red', r: [5, 7], d: 'Reúne dos capas de OSI. TCP/IP no define cómo cruzar el medio, sino que se apoya en Ethernet, Wi-Fi u otra tecnología.' },
];
/** Los dos modelos enfrentados: al seleccionar una capa se ilumina su equivalente. */
@Component({
  selector: 'lab-models',
  template: `<div class="lab"><div class="g"><p>Modelo OSI</p><p>Modelo TCP/IP</p>
      @for (o of OSI; track o[0] + $index; let i = $index) { <button type="button" [style.grid-area]="i + 2 + ' / 1'" [style.--c]="'var(--p' + (grp(i) + 1) + ')'" [class.hot]="grp(i) === g()" [attr.aria-pressed]="s() === i" (click)="s.set(i)"><b class="num">{{ 7 - i }}</b>{{ o[0] }}</button> }
      @for (t of TCP; track t.n; let i = $index) { <button type="button" class="r" [style.grid-area]="t.r[0] + 2 + ' / 2 / ' + (t.r[1] + 2) + ' / 3'" [style.--c]="'var(--p' + (i + 1) + ')'" [class.hot]="i === g()" [attr.aria-pressed]="s() === 10 + i" (click)="s.set(10 + i)">{{ t.n }}</button> }</div>
    <p class="say" aria-live="polite">@if (s() < 10) { <strong>Capa {{ 7 - s() }}, {{ OSI[s()][0].toLowerCase() }}.</strong> {{ OSI[s()][1] }} Ejemplo: {{ low(OSI[s()][2]) }} } @else { <strong>{{ TCP[g()].n }}.</strong> {{ TCP[g()].d }} }</p></div>`,
  styles: `.g{display:grid;grid-template-columns:1fr 1fr;gap:5px clamp(.6rem,5cqi,2.4rem)}.g p{font-weight:650;text-align:center;padding-bottom:.3rem}button{min-width:0;min-height:48px;border:2px solid var(--c);background:var(--bg);border-radius:8px;padding:.4rem .7rem;display:flex;align-items:center;gap:.8rem;text-align:left;line-height:1.2;transition:background .2s}button b{color:var(--c)}.r{justify-content:center;text-align:center;font-weight:600}button:hover{background:color-mix(in oklab,var(--c) 12%,var(--bg))}.hot{background:color-mix(in oklab,var(--c) 20%,var(--bg))!important}[aria-pressed='true']{background:var(--c)!important;color:var(--bg)}[aria-pressed='true'] b{color:inherit}@media(max-width:680px){button{padding:.4rem;gap:.4rem;font-size:.93rem}}@media(max-width:350px){button{font-size:.84rem}}`,
})
export class ModelsLab {
  protected readonly OSI = OSI;
  protected readonly TCP = TCP;
  protected readonly s = signal(4);
  protected grp(i: number) { return TCP.findIndex(t => i >= t.r[0] && i < t.r[1]); }
  protected readonly g = computed(() => (this.s() >= 10 ? this.s() - 10 : this.grp(this.s())));
  /** Conserva las siglas en mayúscula. */
  protected low(t: string) { return /^[A-Z]{2}/.test(t) ? t : t[0].toLowerCase() + t.slice(1); }
}
