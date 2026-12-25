import { Component, computed, signal } from '@angular/core';

/** La vida de un arrendamiento de 24 horas. */
@Component({
  selector: 'lab-renew',
  template: `<div class="lab"><label class="check"><input type="checkbox" [checked]="up()" (change)="up.set(!up())">El servidor está funcionando</label>
    <label class="field"><span>Horas desde que recibió la dirección <output>{{ t() }}</output></span><input type="range" min="0" max="30" [value]="t()" (input)="t.set(+$any($event.target).value)"></label>
    <div class="b" aria-hidden="true"><i [style.width.%]="left() / 24 * 100" [class.low]="left() <= 3"></i></div><p class="l">Quedan <b class="num">{{ left() }}</b> horas de arrendamiento</p>
    <p class="say" aria-live="polite"><strong [class]="r()[0]">{{ r()[1] }}</strong> {{ r()[2] }}</p></div>`,
  styles: `.field{margin:.8rem 0 1.1rem}.b{height:26px;border-radius:7px;background:var(--bg);border:1px solid var(--line);overflow:hidden}.b i{display:block;height:100%;background:var(--acc);transition:width .2s}.b .low{background:var(--bad)}.l{margin-top:.5rem!important;color:var(--ink-2)}.l b{color:var(--ink)}.say .ok{color:var(--ok)}.say .bad{color:var(--bad)}.say .mid{color:var(--p2)}`,
})
export class RenewLab {
  protected readonly t = signal(0);
  protected readonly up = signal(true);
  protected readonly left = computed(() => (this.up() ? 24 - (this.t() % 12) : Math.max(0, 24 - this.t())));
  protected readonly r = computed<[string, string, string]>(() => {
    const t = this.t();
    if (this.up()) return t && t % 12 === 0 ? ['ok', 'Renovado.', 'Al llegar a la mitad del plazo, el equipo le escribe directamente a su servidor, que le concede otras 24 horas. Solo hacen falta dos mensajes.'] : ['ok', 'Todo tranquilo.', t < 12 ? 'El equipo usa la dirección. No hace falta hablar con el servidor hasta la mitad del plazo.' : 'Ya se renovó, y el plazo volvió a empezar. Mientras siga conectado, conserva la misma dirección.'];
    if (t < 12) return ['ok', 'Nadie nota nada.', 'El servidor está apagado, pero el equipo ya tiene su dirección y sigue navegando.'];
    if (t < 21) return ['mid', 'Intenta renovar.', 'Pasó la mitad del plazo. El equipo le escribe a su servidor, no recibe respuesta y seguirá probando. La conexión todavía funciona.'];
    if (t < 24) return ['mid', 'Le pregunta a cualquiera.', 'Pasó el 87,5 % del plazo. Ahora difunde el pedido, por si otro servidor puede renovarle la dirección.'];
    return ['bad', 'Pierde la dirección.', 'El plazo venció. El equipo debe dejar de usarla y empezar de cero con un descubrimiento. Si nadie contesta, puede quedarse con una que empieza con 169.254.'];
  });
}
