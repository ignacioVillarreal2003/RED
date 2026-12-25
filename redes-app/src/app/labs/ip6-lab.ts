import { Component, computed, signal } from '@angular/core';

/** `b`: bits; `g`: columnas de una grilla de 32. */
const F = [
  { n: 'Versión', b: 4, g: 4, v: '6', d: 'Indica qué versión de IP es. Es lo primero que se lee, porque de eso depende cómo interpretar todo lo demás.' },
  { n: 'Clase de tráfico', b: 8, g: 8, v: '0', d: 'Permite dar prioridad a ciertos paquetes, como los de una llamada.' },
  { n: 'Etiqueta de flujo', b: 20, g: 20, v: '0x2C4F1', d: 'Marca los paquetes de una misma conversación para que los routers los traten igual.' },
  { n: 'Longitud de carga útil', b: 16, g: 16, v: '1280', d: 'Cuántos bytes hay después de este encabezado.' },
  { n: 'Encabezado siguiente', b: 8, g: 8, v: '6 (TCP)', d: 'Dice qué viene a continuación. Un 6 significa TCP y un 17, UDP.' },
  { n: 'Límite de saltos', b: 8, g: 8, v: '64', d: 'Cada router le resta uno. Si llega a cero, el paquete se descarta. Evita que un paquete perdido dé vueltas para siempre.' },
  { n: 'Dirección IP de origen', b: 128, g: 32, v: '2001:db8::10', d: 'El equipo que envió el mensaje.' },
  { n: 'Dirección IP de destino', b: 128, g: 32, v: '2001:db8:5::80', d: 'El equipo final, aunque esté a muchas redes de distancia.' },
];
/** Encabezado IPv6 a escala de bits. */
@Component({
  selector: 'lab-ip6',
  template: `<div class="lab"><div class="b" aria-hidden="true">@for (i of [1, 2, 3, 4]; track i) { <span>Byte {{ i }}</span> }</div>
    <div class="g" role="group" aria-label="Campos del encabezado IPv6">@for (f of F; track f.n; let i = $index) { <button type="button" [style.grid-column]="'span ' + f.g" [class.big]="f.b === 128" [class.sm]="f.g < 9" [attr.aria-pressed]="i === s()" (click)="s.set(i)">{{ f.n }}</button> }</div>
    <p class="say" aria-live="polite"><strong>{{ c().n }}.</strong> {{ c().d }} Ocupa {{ c().b % 8 ? c().b + ' bits' : c().b === 8 ? '1 byte' : c().b / 8 + ' bytes' }}. Ejemplo: <code>{{ c().v }}</code></p></div>`,
  styles: `.b{display:grid;grid-template-columns:repeat(4,1fr);text-align:center;font-size:.9rem;color:var(--ink-2);margin-bottom:.4rem}.g{display:grid;grid-template-columns:repeat(32,minmax(0,1fr));gap:3px 0}button{min-width:0;min-height:58px;border:1.5px solid var(--acc);margin-right:-1px;background:var(--bg);padding:.2rem;line-height:1.2;font-size:.97rem}.big{min-height:74px;font-weight:600;max-width:none;font-size:1.05rem}button:hover{background:var(--tint)}[aria-pressed='true']{background:var(--acc)!important;color:var(--bg)}@media(max-width:680px){button{font-size:.8rem;hyphens:auto}.sm{font-size:.66rem;padding:0}}`,
})
export class Ip6Lab {
  protected readonly F = F;
  protected readonly s = signal(7);
  protected readonly c = computed(() => F[this.s()]);
}
