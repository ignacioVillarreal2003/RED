import { Component, computed, signal } from '@angular/core';

export const PART = [
  { n: 'LED de estado', x: 'Resumen de salud: el sistema, la fuente y el modo que muestran las luces de los puertos. Es lo primero que se mira, antes de tocar nada.' },
  { n: 'Consola', x: 'La entrada de administración que no necesita red. Aquí va el cable de consola, o uno USB. No transporta tráfico de usuarios.' },
  { n: 'Almacenamiento', x: 'Un puerto USB para copiar una imagen del sistema o una configuración. No sirve para conectar una computadora a la red.' },
  { n: 'Puertos de acceso', x: 'Los de los equipos finales: computadoras, impresoras, teléfonos, puntos de acceso. En este modelo son 24, de 1 Gbps y con PoE.' },
  { n: 'Enlace ascendente', x: 'Unen el switch con el resto de la red. Son menos y más rápidos, porque por ellos pasa el tráfico de todos los demás.' },
];
export const LED = [
  { n: 'Apagada', c: '', x: 'No hay enlace. El cable está suelto, el otro equipo está apagado o alguien desactivó el puerto.' },
  { n: 'Verde fija', c: 'g', x: 'Hay enlace y en este momento no pasa tráfico.' },
  { n: 'Verde que parpadea', c: 'g b', x: 'Hay enlace y pasan datos. Es lo normal en un puerto en uso.' },
  { n: 'Alterna verde y ámbar', c: 'g a', x: 'Hay enlace con errores: colisiones de más, errores de CRC. Revisa el cable y el dúplex.' },
  { n: 'Ámbar fija', c: 'a', x: 'El puerto está bloqueado y no reenvía. Durante el primer medio minuto suele ser STP, que comprueba que no haya un círculo.' },
];
/** El frente de un switch y lo que dicen sus luces. */
@Component({
  selector: 'lab-switch-front',
  template: `<div class="lab"><div class="box" role="group" aria-label="Partes del frente"><button type="button" class="s" [attr.aria-pressed]="p() === 0" (click)="p.set(0)" aria-label="LED de estado"><i class="g"></i><i class="g"></i><i></i></button><button type="button" [attr.aria-pressed]="p() === 1" (click)="p.set(1)" aria-label="Consola"><i class="j co"></i></button><button type="button" [attr.aria-pressed]="p() === 2" (click)="p.set(2)" aria-label="Almacenamiento"><i class="u"></i></button>
      <button type="button" class="pp" [attr.aria-pressed]="p() === 3" (click)="p.set(3)" aria-label="Puertos de acceso">@for (i of N; track i) { <span><i [class]="'l ' + (i === 0 ? LED[l()].c : i % 5 === 4 ? '' : 'g')"></i><i class="j"></i></span> }</button><button type="button" [attr.aria-pressed]="p() === 4" (click)="p.set(4)" aria-label="Enlace ascendente"><i class="q"></i><i class="q"></i></button></div>
    <p class="d" aria-live="polite"><strong>{{ PART[p()].n }}.</strong> {{ PART[p()].x }}</p>
    <p class="h">Ahora mira la luz del primer puerto</p><div class="row" role="group" aria-label="Luz del primer puerto">@for (x of LED; track x.n; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="l() === i" (click)="l.set(i); p.set(3)">{{ x.n }}</button> }</div>
    <p class="say" aria-live="polite">{{ LED[l()].x }}</p></div>`,
  styles: `.box{display:flex;gap:.5rem;padding:.8rem;border:1px solid var(--line);border-radius:12px;background:var(--bg);flex-wrap:wrap}.box button{border:2px solid transparent;border-radius:8px;background:var(--tint);padding:.5rem;cursor:pointer;display:flex;gap:4px;align-items:center;justify-content:center;min-width:44px;min-height:64px}.box button:hover,.box button[aria-pressed=true]{border-color:var(--acc)}.box .s{flex-direction:column}.box .pp{flex:1 1 300px;display:grid;grid-template-columns:repeat(12,1fr);gap:5px 4px}.pp span{display:grid;justify-items:center;gap:3px}i{display:block}.s i,.l{width:8px;height:8px;border-radius:50%;background:var(--line)}i.g{background:var(--ok)}i.a{background:var(--p2)}i.g.a{animation:al 1.2s steps(1) infinite}i.b{animation:bl .45s steps(1) infinite}@keyframes al{50%{background:var(--ok)}}@keyframes bl{50%{opacity:.2}}.j{width:100%;max-width:20px;height:15px;border:2px solid var(--ink-2);border-radius:3px}.j.co{width:20px;border-color:var(--p1)}.u{width:20px;height:9px;border:2px solid var(--ink-2)}.q{width:22px;height:26px;border:2px solid var(--p3);border-radius:3px}.d{margin:1rem 0 1.3rem!important;min-height:4.8rem}.d strong{color:var(--acc)}.h{font-weight:600;margin-bottom:.6rem!important}.say{min-height:5.5rem}@media(prefers-reduced-motion:reduce){i.g.a,i.b{animation:none}i.g.a{background:linear-gradient(90deg,var(--ok) 50%,var(--p2) 50%)}i.b{outline:2px solid var(--ok);outline-offset:2px}}`,
})
export class SwitchFrontLab {
  protected readonly PART = PART; protected readonly LED = LED; protected readonly N = Array.from({ length: 24 }, (_, i) => i);
  protected readonly p = signal(0); protected readonly l = signal(2);
}
