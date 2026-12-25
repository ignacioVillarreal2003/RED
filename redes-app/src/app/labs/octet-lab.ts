import { Component, computed, signal } from '@angular/core';

const K = [
  { n: 'Uso general', c: 'gen' }, { n: 'Privadas', c: 'pri' }, { n: 'Contienen un bloque especial', c: 'mix' }, { n: 'Bucle invertido', c: 'loo' }, { n: 'Multidifusión', c: 'mul' }, { n: 'Reservadas', c: 'res' },
];
const D: Record<number, [number, string]> = {
  0: [5, '0.0.0.0 significa «todavía no tengo dirección». La usa un equipo mientras pide una por DHCP.'],
  10: [1, 'Todo el bloque 10.0.0.0/8 es privado: más de 16 millones de direcciones para una sola organización.'],
  100: [2, 'De 100.64 a 100.127 es un bloque para proveedores que comparten direcciones entre sus clientes (CGNAT). El resto es de uso general.'],
  127: [3, 'Bucle invertido: el equipo se habla a sí mismo. Son 16 millones de direcciones y casi siempre se usa una, 127.0.0.1.'],
  169: [2, 'El bloque 169.254 es de enlace local: el equipo se la asignó solo. El resto es de uso general.'],
  172: [2, 'De 172.16 a 172.31 es privado. Cuidado: 172.15 y 172.32 no lo son.'],
  192: [2, '192.168 es privado y 192.0.2 está reservado para ejemplos. El resto es de uso general.'],
  198: [2, '198.51.100 está reservado para ejemplos, y 198.18 y 198.19, para pruebas de rendimiento.'],
  203: [2, '203.0.113 está reservado para ejemplos, como los de este sitio.'],
  255: [5, '255.255.255.255 es la difusión limitada: todos los equipos de la red local.'],
};
/** Las 256 posibilidades del primer octeto y para qué se usa cada una. */
@Component({
  selector: 'lab-octet',
  template: `<div class="lab"><div class="g" role="group" aria-label="Primer octeto">@for (i of all; track i) { <button type="button" [class]="K[kind(i)].c" [attr.aria-pressed]="s() === i" [attr.aria-label]="i + ', ' + K[kind(i)].n" (click)="s.set(i)">{{ i }}</button> }</div>
    <ul class="k">@for (k of K; track k.c) { <li [class]="k.c">{{ k.n }}</li> }</ul>
    <p class="say" aria-live="polite"><strong class="num">{{ s() }}.x.x.x</strong> {{ txt() }}</p></div>`,
  styles: `.g{display:grid;grid-template-columns:repeat(16,minmax(0,1fr));gap:3px}button{border:0;border-radius:4px;padding:0;min-height:32px;font:500 .8rem var(--mono,monospace);background:var(--bg);color:var(--ink-2)}button:hover{outline:2px solid var(--ink-2)}.g .pri,.k .pri::before{background:var(--p1);color:var(--bg)}.g .mix,.k .mix::before{background:color-mix(in oklab,var(--p1) 42%,var(--bg));color:var(--ink)}.g .loo,.k .loo::before{background:var(--p2);color:var(--bg)}.g .mul,.k .mul::before{background:var(--p3);color:var(--bg)}.g .res,.k .res::before{background:color-mix(in oklab,var(--ink-2) 45%,var(--bg));color:var(--ink)}[aria-pressed='true']{outline:3px solid var(--ink);outline-offset:1px;position:relative;z-index:1}.k{list-style:none;display:flex;flex-wrap:wrap;gap:.2rem 1.2rem;padding:0!important;margin:1rem 0!important;font-size:.93rem}.k li{margin:0!important;padding:0!important;display:flex;align-items:center;gap:.45rem;position:static!important}.k li::before{content:''!important;position:static!important;width:14px!important;height:14px!important;border-radius:3px;background:var(--bg)}.say .num{margin-right:.3rem}@media(max-width:680px){.g{grid-template-columns:repeat(8,minmax(0,1fr))}button{min-height:30px}}`,
})
export class OctetLab {
  protected readonly K = K;
  protected readonly all = Array.from({ length: 256 }, (_, i) => i);
  protected readonly s = signal(127);
  protected kind(i: number) { return D[i]?.[0] ?? (i > 239 ? 5 : i > 223 ? 4 : 0); }
  protected readonly txt = computed(() => { const i = this.s(); return D[i]?.[1] ?? ['Direcciones de unidifusión de uso general. La mayoría puede asignarse a un equipo en Internet.', '', '', '', 'Multidifusión: cada dirección representa a un grupo. Nunca aparece como origen.', 'Bloque experimental, guardado en su momento para usos futuros. No se asigna a equipos.'][this.kind(i)]; });
}
