import { Component, computed, signal } from '@angular/core';

const EX = ['192.168.1.300', '10.0.5', '172.16.30.5', '192,168,1,1', '127.0.0.1', '224.0.0.9'];
/** Revisa una dirección escrita a mano y explica qué tiene de especial. */
@Component({
  selector: 'lab-valid',
  template: `<div class="lab"><label class="field"><span>Dirección IPv4</span><input class="num" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" maxlength="24" [value]="t()" (input)="t.set($any($event.target).value)"></label>
    <div class="row">Probar con @for (e of EX; track e) { <button class="btn num" type="button" (click)="t.set(e)">{{ e }}</button> }</div>
    <p class="say" aria-live="polite"><strong [class]="r()[0] ? 'ok' : 'bad'">{{ r()[1] }}</strong> {{ r()[2] }}</p></div>`,
  styles: `.field input{max-width:22rem;font-size:1.25rem}.row{margin:1rem 0}.say .ok{color:var(--ok)}.say .bad{color:var(--bad)}`,
})
export class ValidLab {
  protected readonly EX = EX;
  protected readonly t = signal(EX[0]);
  protected readonly r = computed<[boolean, string, string]>(() => {
    const s = this.t().trim();
    if (!s) return [false, 'Falta la dirección.', 'Escribe cuatro números separados por puntos.'];
    const x = s.match(/[^\d.]/);
    if (x) return [false, 'No es válida.', x[0] === ',' ? 'Los números se separan con puntos, no con comas.' : `Solo lleva números y puntos. Sobra «${x[0]}».`];
    const p = s.split('.');
    if (p.length !== 4) return [false, 'No es válida.', `Lleva cuatro números y aquí hay ${p.filter(Boolean).length}.`];
    if (p.some(q => !q)) return [false, 'No es válida.', 'Falta un número entre los puntos.'];
    const b = p.find(q => +q > 255);
    if (b) return [false, 'No es válida.', `El ${b} no cabe en un octeto. Con ocho bits, el máximo es 255.`];
    if (p.some(q => q.length > 1 && q[0] === '0')) return [false, 'Es ambigua.', 'Conviene quitar los ceros a la izquierda. Algunos programas los interpretan como otro sistema de numeración.'];
    const [a, c] = p.map(Number);
    if (s === '255.255.255.255') return [true, 'Difusión.', 'Significa «todos los equipos de esta red». No se asigna a ninguno.'];
    if (a === 0) return [true, 'Reservada.', '0.0.0.0 significa «todavía no tengo dirección». No se asigna a un equipo.'];
    if (a === 127) return [true, 'Bucle local.', 'Con ella, el equipo se habla a sí mismo. Lo que se envía ahí nunca sale al cable.'];
    if (a === 10 || (a === 172 && c > 15 && c < 32) || (a === 192 && c === 168)) return [true, 'Privada.', 'Sirve dentro de una casa o empresa. Muchas redes usan la misma, y no circula por Internet.'];
    if (a === 169 && c === 254) return [true, 'Provisional.', 'El equipo se la asignó solo porque ningún servidor le dio una. Suele indicar un problema con DHCP.'];
    if (a === 100 && c > 63 && c < 128) return [true, 'Compartida.', 'La usan los proveedores entre su red y la de sus clientes. No es pública.'];
    if (a >= 224 && a < 240) return [true, 'Multidifusión.', 'Representa a un grupo de equipos y no a uno solo.'];
    if (a >= 240) return [true, 'Reservada.', 'Este rango se guardó para usos futuros.'];
    if (['192.0.2', '198.51.100', '203.0.113'].includes(p.slice(0, 3).join('.'))) return [true, 'De ejemplo.', 'Está reservada para documentación, como en este sitio.'];
    return [true, 'Pública.', 'Está fuera de los principales rangos reservados, así que podría usarse en Internet.'];
  });
}
