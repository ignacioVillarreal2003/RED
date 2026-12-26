import { Component, computed, signal } from '@angular/core';

export const METHODS = ['Ascendente', 'Descendente', 'Divide y vencerás', 'Seguir la ruta', 'Sustitución', 'Comparación', 'Deducción informada'];
export const SITS: { q: string; a: number[]; x: string }[] = [
  { q: 'Acaban de cablear un piso. Ninguno de los puestos nuevos tiene conexión.', a: [0], x: 'Instalación nueva y nada funciona: lo más probable es lo físico. Se empieza por la luz de enlace.' },
  { q: 'Un usuario navega bien, pero su programa de correo no envía.', a: [1], x: 'Si navega, las capas de abajo funcionan. Se empieza por la aplicación.' },
  { q: 'Varios usuarios no llegan a un servidor. No hay ninguna pista más.', a: [2], x: 'Un ping al servidor parte el problema en dos: si responde, mira hacia arriba; si no, hacia abajo.' },
  { q: 'Una oficina no llega a otra. En el medio hay siete routers.', a: [3, 2], x: 'Primero, tracert. Muestra por dónde va el tráfico, y se revisan solo esos equipos.' },
  { q: 'El router de la tienda se reinicia solo. Hay uno igual en el depósito, y es sábado a la tarde.', a: [4], x: 'Se cambia y la tienda vuelve a vender. El dañado se estudia después, con calma.' },
  { q: 'Dos sucursales con el mismo equipo y la misma función. Una anda y la otra no.', a: [5], x: 'Se ponen las dos configuraciones lado a lado. La diferencia suele ser la causa, y hay que entender por qué.' },
  { q: 'Es la tercera vez en el mes que ese teléfono pierde la red. Las otras dos fue el mismo cable.', a: [6, 4], x: 'Con antecedentes, la corazonada tiene fundamento. Si no se confirma con la primera prueba, vuelve a un método ordenado.' },
];
/** Elegir el método según la situación. */
@Component({
  selector: 'lab-method',
  template: `<div class="lab"><p class="q" aria-live="polite"><b class="num">{{ i() + 1 }} de {{ SITS.length }}</b> {{ SITS[i()].q }}</p>
    <div class="row" role="group" aria-label="Método">@for (m of METHODS; track m; let k = $index) { <button class="btn" type="button" [attr.aria-pressed]="p() === k" (click)="p.set(k)">{{ m }}</button> }</div>
    <p class="say" aria-live="polite">@if (p() < 0) { ¿Por dónde empiezas? } @else if (ok()) { <strong class="ok">Buena elección.</strong>&ngsp;{{ SITS[i()].x }} } @else { <strong class="bad">Se puede, pero hay uno más rápido.</strong>&ngsp;Fíjate en qué parte ya sabes que funciona, y si es algo nuevo o conocido. }</p>
    <button class="btn" [class.pri]="ok()" type="button" (click)="next()">{{ i() === SITS.length - 1 ? 'Volver a empezar' : 'Siguiente situación' }}</button></div>`,
  styles: `.q{font-weight:600;line-height:1.45;min-height:5.6rem}.q b{display:block;color:var(--acc);font-size:.93rem}.say{min-height:6rem;margin-top:1rem!important}.ok{color:var(--ok)}.bad{color:var(--bad)}`,
})
export class MethodLab {
  protected readonly METHODS = METHODS; protected readonly SITS = SITS;
  protected readonly i = signal(0); protected readonly p = signal(-1);
  protected readonly ok = computed(() => SITS[this.i()].a.includes(this.p()));
  protected next() { this.i.update(i => (i + 1) % SITS.length); this.p.set(-1); }
}
