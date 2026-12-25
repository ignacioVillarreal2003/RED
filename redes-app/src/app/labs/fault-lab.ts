import { Component, computed, signal } from '@angular/core';

const TESTS = ['Mirar la luz de enlace', 'Ver la configuración IP', 'Hacer ping al router', 'Hacer ping a 203.0.113.10', 'Abrir skillsforall.srv'];
const F = [
  { n: 'El cable de la PC está suelto', r: ['Apagada', 'Sin conexión', 'Falla', 'Falla', 'Falla'], w: 'Sin luz no hay enlace físico, y nada de lo que está por encima puede funcionar.' },
  { n: 'La PC no recibe datos de DHCP', r: ['Encendida', '169.254.18.7', 'Falla', 'Falla', 'Falla'], w: 'Hay enlace, pero la dirección 169.254 indica que ningún servidor DHCP contestó.' },
  { n: 'El módem está desconectado del router', r: ['Encendida', '192.168.0.10', 'Responde', 'Falla', 'Falla'], w: 'La red local funciona hasta el router. El problema empieza justo después.' },
  { n: 'El servidor DNS no responde', r: ['Encendida', '192.168.0.10', 'Responde', 'Responde', 'No se encontró el nombre'], w: 'Si se llega por dirección y no por nombre, solo falta quien traduzca los nombres.' },
];
/** Diagnóstico por capas de una falla elegida por el simulador. */
@Component({
  selector: 'lab-fault',
  template: `<div class="lab"><p>La PC de la oficina no abre la página. Usa las pruebas que necesites y después elige la causa.</p>
    <ol>@for (t of TESTS; track t; let i = $index) { <li><button class="btn" type="button" [disabled]="seen().has(i)" (click)="test(i)">{{ t }}</button><span class="num" [class.bad]="seen().has(i) && isBad(i)" [class.ok]="seen().has(i) && !isBad(i)">{{ seen().has(i) ? F[f()].r[i] : '' }}</span></li> }</ol>
    <p><strong>¿Cuál es la causa?</strong></p><div class="c">@for (x of F; track x.n; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="pick() === i" (click)="pick.set(i)">{{ x.n }}</button> }</div>
    <p class="say" aria-live="polite">@if (pick() < 0) { Consejo: empieza por lo físico y avanza. Una prueba del medio también puede descartar varias causas a la vez. } @else if (pick() === f()) { <strong>Correcto, con {{ seen().size }} {{ seen().size === 1 ? 'prueba' : 'pruebas' }}.</strong> {{ F[f()].w }} } @else { <strong>No es esa.</strong> Compara lo que esperarías ver con esa falla y lo que muestran las pruebas. }</p>
    <button class="btn" type="button" (click)="next()">Otra falla</button></div>`,
  styles: `ol{list-style:none;padding:0!important;margin:1rem 0!important;display:grid;gap:.5rem}li{display:grid;grid-template-columns:18rem 1fr;gap:1rem;align-items:center;margin:0!important;padding:0!important}li .btn{text-align:left}.c{display:grid;grid-template-columns:1fr 1fr;gap:.5rem;margin-top:.6rem}.c .btn{text-align:left}.say{margin-bottom:.8rem!important}@media(max-width:680px){li,.c{grid-template-columns:1fr;gap:.3rem}}`,
})
export class FaultLab {
  protected readonly TESTS = TESTS;
  protected readonly F = F;
  protected readonly f = signal(2);
  protected readonly pick = signal(-1);
  protected readonly seen = signal(new Set<number>());
  protected readonly isBad = (i: number) => /Falla|Apagada|169|Sin|No se/.test(F[this.f()].r[i]);
  protected test(i: number) { this.seen.update(s => new Set(s).add(i)); }
  protected next() { this.f.update(f => (f + 1 + Math.floor(Math.random() * 3)) % 4); this.pick.set(-1); this.seen.set(new Set()); }
}
