import { Component, computed, signal } from '@angular/core';

interface L { k: string; v: string; d: string; bad?: boolean }
const l = (k: string, v: string, d: string, bad = false): L => ({ k, v, d, bad });
const IP = l('Dirección IPv4', '10.10.10.130', 'La de tu equipo. Es privada: solo vale dentro de tu red.'), MK = l('Máscara de subred', '255.255.255.0', 'Indica qué direcciones son vecinas: las que empiezan con 10.10.10.');
const GW = l('Puerta de enlace predeterminada', '10.10.10.1', 'El router. Debe pertenecer a la misma red que tu equipo.'), MAC = l('Dirección física', '00-13-02-47-8C-6A', 'La MAC de la tarjeta. Solo aparece con /all.');
const D = l('DHCP habilitado', 'sí', 'La configuración llega sola. Si dice «no», alguien la escribió a mano.'), S = l('Servidor DHCP', '10.10.10.1', 'Quién entregó la configuración. En una casa suele ser el router.'), N = l('Servidores DNS', '10.10.10.1', 'A quién se preguntan los nombres.');
const LE = l('La concesión expira', '11 de septiembre', 'Hasta cuándo puedes usar esta dirección sin renovarla.');
const C: { n: string; b: L[]; a: L[]; t: string; d: string; ok?: boolean }[] = [
  { n: 'Todo bien', b: [IP, MK, GW], a: [MAC, D, S, LE, N], t: 'La configuración es correcta.', d: 'Si algo no funciona, el problema está en otro lado. El paso siguiente es un ping.', ok: true },
  { n: 'Equipo 1', b: [l('Estado de los medios', 'medios desconectados', 'No hay enlace: falta el cable, está suelto o el puerto no funciona.', true)], a: [MAC, D], t: 'No hay conexión física.', d: 'Ningún comando lo arregla. Revisa el cable y la luz de enlace.' },
  { n: 'Equipo 2', b: [l('Dirección IPv4 de configuración automática', '169.254.18.7', 'Windows se la inventó porque ningún servidor DHCP contestó.', true), l('Máscara de subred', '255.255.0.0', 'La que corresponde a esas direcciones.'), l('Puerta de enlace predeterminada', '', 'Vacía: no hay salida a otras redes.', true)], a: [MAC, D], t: 'No recibió respuesta de DHCP.', d: 'Prueba ipconfig /renew. Si vuelve a fallar, revisa el servidor DHCP y la conexión con él.' },
  { n: 'Equipo 3', b: [IP, MK, l('Puerta de enlace predeterminada', '10.10.1.1', 'No está en la red 10.10.10.0. Sobra o falta una cifra.', true)], a: [MAC, l('DHCP habilitado', 'no', 'Se configuró a mano, y ahí se coló el error.'), N], t: 'La puerta de enlace está mal escrita.', d: 'Habla con sus vecinos, pero no con otras redes. Corrígela o activa DHCP.' },
  { n: 'Equipo 4', b: [IP, MK, GW], a: [MAC, l('DHCP habilitado', 'no', 'Se configuró a mano.'), l('Servidores DNS', '', 'Vacío: nadie traducirá los nombres.', true)], t: 'Falta el servidor DNS.', d: 'Con ipconfig solo, todo parecía estar bien. Hizo falta /all para verlo.' },
];
/** Lectura de ipconfig línea por línea, con equipos que tienen algo mal. */
@Component({
  selector: 'lab-ipconf',
  template: `<div class="lab"><div class="row" role="group" aria-label="Equipo">@for (x of C; track x.n; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="k() === i" (click)="k.set(i); s.set(-1); show.set(false)">{{ x.n }}</button> }</div>
    <label class="check c"><input type="checkbox" [checked]="all()" (change)="all.set(!all()); s.set(-1)"><span>Agregar <b class="num">/all</b></span></label>
    <p class="cmd num">C:\\&gt; ipconfig{{ all() ? ' /all' : '' }}</p>
    <div class="t" role="group" aria-label="Líneas de la salida">@for (x of rows(); track x.k; let i = $index) { <button type="button" [attr.aria-pressed]="s() === i" (click)="s.set(i)"><span>{{ x.k }}</span><b class="num">{{ x.v || '(vacío)' }}</b></button> }</div>
    <p class="say" aria-live="polite">@if (rows()[s()]; as r) { <strong [class.bad]="r.bad">{{ r.k }}.</strong> {{ r.d }} } @else { Selecciona una línea para saber qué indica. }</p>
    <div class="row e"><button class="btn" type="button" [attr.aria-expanded]="show()" (click)="show.set(!show())">{{ show() ? 'Ocultar' : 'Ver' }} el diagnóstico</button></div>
    @if (show()) { <p class="r" aria-live="polite"><strong [class]="C[k()].ok ? 'ok' : 'bad'">{{ C[k()].t }}</strong> {{ C[k()].d }}</p> }</div>`,
  styles: `.c{margin:.9rem 0 .6rem}.cmd{background:var(--bg);border-radius:8px;padding:.6rem .9rem;margin:0 0 .6rem!important;font-weight:650}.t{display:grid;gap:.3rem;margin-bottom:1rem}.t button{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:.1rem .8rem;align-items:center;text-align:left;border:2px solid var(--line);background:var(--bg);border-radius:8px;padding:.45rem .8rem;min-height:44px}.t button:hover{border-color:var(--ink-2)}.t [aria-pressed='true']{border-color:var(--acc);background:var(--tint)}.t span{font-size:.94rem}.t b{font-size:.9rem;overflow-wrap:anywhere}.e{margin-top:1rem}.r{margin:.9rem 0 0!important}.ok{color:var(--ok)}.bad{color:var(--bad)}@media(max-width:480px){.t button{grid-template-columns:minmax(0,1fr)}}`,
})
export class IpconfLab {
  protected readonly C = C;
  protected readonly k = signal(0);
  protected readonly all = signal(false);
  protected readonly s = signal(-1);
  protected readonly show = signal(false);
  protected readonly rows = computed(() => [...C[this.k()].b, ...(this.all() ? C[this.k()].a : [])]);
}
