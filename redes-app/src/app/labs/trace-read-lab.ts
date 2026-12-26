import { Component, computed, signal } from '@angular/core';

export const MEAN = ['Funciona. Un router no contesta, y nada más.', 'Dos routers se devuelven el paquete.', 'Se detiene en la red del proveedor.', 'Un tramo largo agrega demora.', 'La demora de un salto es engañosa.'];
export const OUT: { o: string; a: number; x: string }[] = [
  { o: '  1    1 ms    1 ms    1 ms  10.63.11.1\n  2    *       *       *     Tiempo de espera agotado\n  3    9 ms    8 ms    9 ms  198.51.100.9\n  4   12 ms   12 ms   13 ms  203.0.113.10\n\nTraza completa.', a: 0, x: 'El salto 2 reenvía: si no, los siguientes no aparecerían. Solo que no avisa, o ese aviso se filtra.' },
  { o: '  1    1 ms    1 ms    1 ms  10.63.11.1\n  2    8 ms    8 ms    9 ms  10.69.63.1\n  3    9 ms    9 ms    8 ms  10.69.63.2\n  4   15 ms   16 ms   15 ms  10.69.63.1\n  5   16 ms   15 ms   16 ms  10.69.63.2\n ...', a: 1, x: 'Las mismas dos direcciones, alternadas. Cada router cree que el otro es el camino. Es un error en las rutas, no en el cable.' },
  { o: '  1    1 ms    1 ms    1 ms  10.63.11.1\n  2    8 ms    9 ms    8 ms  198.51.100.1\n  3    *       *       *     Tiempo de espera agotado\n  4    *       *       *     Tiempo de espera agotado\n ...\n 30    *       *       *     Tiempo de espera agotado', a: 2, x: 'Después del salto 2 no contesta nadie, ni el destino. Tu red está bien. Es la prueba que hay que enviarle al proveedor.' },
  { o: '  1    1 ms    1 ms    1 ms  10.63.11.1\n  2    8 ms    8 ms    9 ms  198.51.100.1\n  3  112 ms  111 ms  112 ms  198.51.100.77\n  4  113 ms  112 ms  114 ms  203.0.113.10\n\nTraza completa.', a: 3, x: 'La demora sube en el salto 3 y se mantiene hasta el final. Puede ser un cable submarino: es distancia, no una falla.' },
  { o: '  1    1 ms    1 ms    1 ms  10.63.11.1\n  2    8 ms    8 ms    9 ms  198.51.100.1\n  3  186 ms   94 ms  210 ms  198.51.100.77\n  4   12 ms   12 ms   13 ms  203.0.113.10\n\nTraza completa.', a: 4, x: 'El destino está más lejos y contesta en 12 ms. El salto 3 reenvía rápido y contesta despacio: avisar es su tarea menos importante.' },
];
/** Leer trazas y decidir qué significan. */
@Component({
  selector: 'lab-trace-read',
  template: `<div class="lab"><p class="num h">Traza {{ i() + 1 }} de {{ OUT.length }}</p><pre tabindex="0" aria-label="Salida de tracert">{{ OUT[i()].o }}</pre>
    <div class="v" role="group" aria-label="Qué significa">@for (m of MEAN; track m; let k = $index) { <button class="btn" type="button" [attr.aria-pressed]="p() === k" (click)="p.set(k)">{{ m }}</button> }</div>
    <p class="say" aria-live="polite">@if (p() < 0) { Lee toda la traza, hasta el final. Después elige. } @else if (ok()) { <strong class="ok">Bien leído.</strong>&ngsp;{{ OUT[i()].x }} } @else { <strong class="bad">No es eso.</strong>&ngsp;Mira qué ocurre en las líneas siguientes. }</p>
    <button class="btn" [class.pri]="ok()" type="button" (click)="next()">{{ i() === OUT.length - 1 ? 'Volver a empezar' : 'Siguiente traza' }}</button></div>`,
  styles: `.h{color:var(--acc);font-weight:600;margin:0!important}pre{min-height:11.5rem;overflow-x:auto;margin:.6rem 0 1rem!important}.v{display:grid;gap:.4rem}.v .btn{text-align:left}.say{min-height:6rem;margin-top:1rem!important}.ok{color:var(--ok)}.bad{color:var(--bad)}`,
})
export class TraceReadLab {
  protected readonly OUT = OUT; protected readonly MEAN = MEAN; protected readonly i = signal(0); protected readonly p = signal(-1);
  protected readonly ok = computed(() => this.p() === OUT[this.i()].a);
  protected next() { this.i.update(i => (i + 1) % OUT.length); this.p.set(-1); }
}
