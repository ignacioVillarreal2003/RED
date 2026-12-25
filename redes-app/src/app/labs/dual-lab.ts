import { Component, computed, signal } from '@angular/core';

const O = ['Solo IPv4', 'IPv4 e IPv6', 'Solo IPv6'];
/** Qué pares de equipos pueden hablarse. */
@Component({
  selector: 'lab-dual',
  template: `<div class="lab"><div class="two">@for (s of [a, b]; track $index; let j = $index) { <label class="field"><span>{{ j ? 'El sitio web tiene' : 'Tu dispositivo tiene' }}</span><select [value]="s()" (change)="s.set(+$any($event.target).value)">@for (o of O; track o; let i = $index) { <option [value]="i" [selected]="i === s()">{{ o }}</option> }</select></label> }</div>
    <label class="check"><input type="checkbox" [checked]="n()" (change)="n.set(!n())">Tu proveedor ofrece NAT64</label>
    <p class="say" aria-live="polite"><strong [class]="r()[0] ? 'ok' : 'bad'">{{ r()[1] }}</strong> {{ r()[2] }}</p></div>`,
  styles: `.check{margin:1rem 0}.say .ok{color:var(--ok)}.say .bad{color:var(--bad)}`,
})
export class DualLab {
  protected readonly O = O;
  protected readonly a = signal(2);
  protected readonly b = signal(0);
  protected readonly n = signal(false);
  protected readonly r = computed<[boolean, string, string]>(() => {
    const a = this.a(), b = this.b();
    if (a === 1 && b === 1) return [true, 'Se comunican.', 'Comparten las dos versiones. Lo habitual es que se prefiera IPv6 y que IPv4 quede de respaldo.'];
    if (a > 0 && b > 0) return [true, 'Se comunican por IPv6.', 'Es la única versión que comparten.'];
    if (a < 2 && b < 2) return [true, 'Se comunican por IPv4.', 'Es la única versión que comparten.'];
    if (a === 2) return this.n() ? [true, 'Se comunican, con ayuda.', 'NAT64 traduce en el camino. Es lo que hacen muchas redes móviles, y quien usa el teléfono no lo nota.'] : [false, 'No se comunican.', 'No tienen una versión en común. Activa NAT64.'];
    return [false, 'No se comunican.', 'Tu dispositivo ni siquiera puede escribir una dirección IPv6 como destino. NAT64 ayuda en el sentido contrario, de IPv6 hacia IPv4.'];
  });
}
