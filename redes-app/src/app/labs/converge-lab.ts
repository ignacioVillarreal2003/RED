import { Component, computed, signal } from '@angular/core';

const M = ['Una ruta estática', 'Estática con respaldo flotante', 'OSPF', 'OSPF con BFD'];
const F = ['Se corta el cable de R1', 'Falla en el medio, sin que caiga ninguna interfaz'];
/** Segundos sin servicio; `null` es «hasta que alguien intervenga». */
export const down = (m: number, f: number): number | null => (m === 0 ? null : m === 1 ? (f ? null : 1) : m === 2 ? (f ? 40 : 1) : 1);
const E: [string, string][][][] = [
  [[['0 s', 'La interfaz cae y la ruta sale de la tabla.'], ['Después', 'No hay otra ruta. Los paquetes se descartan hasta que alguien escriba una.']], [['0 s', 'La interfaz sigue encendida, y la ruta, en su lugar.'], ['Después', 'R1 envía los paquetes a un camino muerto. Nada en su tabla lo delata.']]],
  [[['0 s', 'La interfaz cae y la ruta principal sale de la tabla.'], ['Enseguida', 'Entra la flotante, que esperaba con una distancia mayor.']], [['0 s', 'La interfaz sigue encendida, así que la ruta principal no se retira.'], ['Después', 'La flotante nunca llega a usarse. Haría falta vigilar el destino con IP SLA.']]],
  [[['0 s', 'La interfaz cae. R1 y R2 lo notan en el acto.'], ['Enseguida', 'Avisan a los demás, y todos recalculan sobre el mapa nuevo.']], [['0 a 10 s', 'Falta el primer saludo de R2. R1 espera: pudo perderse uno solo.'], ['40 s', 'Se cumple el intervalo muerto. R1 da por perdido a R2, avisa y recalcula.']]],
  [[['0 s', 'La interfaz cae. R1 y R2 lo notan en el acto.'], ['Enseguida', 'Avisan a los demás, y todos recalculan sobre el mapa nuevo.']], [['Menos de 1 s', 'BFD envía saludos muy livianos varias veces por segundo. Si faltan tres seguidos, avisa.'], ['Enseguida', 'OSPF no espera sus 40 segundos y recalcula.']]],
];
/** Cuánto dura una interrupción según el tipo de ruta y la forma de la falla. */
@Component({
  selector: 'lab-converge',
  template: `<div class="lab"><p class="h">Cómo conoce R1 el camino</p><div class="row" role="group" aria-label="Tipo de ruta">@for (x of M; track x; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="m() === i" (click)="m.set(i)">{{ x }}</button> }</div>
    <p class="h b">Qué falla</p><div class="row" role="group" aria-label="Tipo de falla">@for (x of F; track x; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="f() === i" (click)="f.set(i)">{{ x }}</button> }</div>
    <h4>Tiempo sin servicio <span class="num">{{ d() === null ? 'sin límite' : d() === 1 ? 'cerca de 1 s' : d() + ' s' }}</span></h4>
    <div class="bar" role="img" [attr.aria-label]="d() === null ? 'No se recupera solo' : 'Se recupera en unos ' + d() + ' segundos'"><i [style.width.%]="d() === null ? 100 : (100 * d()!) / 60"></i></div><p class="ax num"><span>0</span><span>20 s</span><span>40 s</span><span>60 s</span></p>
    <dl aria-live="polite">@for (e of ev(); track e[1]) { <dt class="num">{{ e[0] }}</dt><dd>{{ e[1] }}</dd> }</dl></div>`,
  styles: `.h{font-weight:600;margin-bottom:.5rem!important}.h.b{margin-top:1rem!important}h4{margin:1.3rem 0 .4rem!important;display:flex;justify-content:space-between;font-size:1rem}.bar{height:26px;border-radius:7px;background:var(--ok);overflow:hidden}.bar i{display:block;height:100%;background:var(--bad);transition:width .25s}.ax{display:flex;justify-content:space-between;color:var(--ink-2);font-size:.9rem}dl{border-top:1px solid var(--line);padding-top:.9rem;margin:1rem 0 0!important;display:grid;grid-template-columns:7.500rem 1fr;gap:.5rem 1rem;min-height:9rem;align-content:start}dt,dd{margin:0!important}@media(max-width:680px){dl{grid-template-columns:1fr;gap:.2rem}dd{margin-bottom:.6rem!important}}`,
})
export class ConvergeLab {
  protected readonly M = M; protected readonly F = F;
  protected readonly m = signal(0); protected readonly f = signal(0);
  protected readonly d = computed(() => down(this.m(), this.f()));
  protected readonly ev = computed(() => E[this.m()][this.f()]);
}
