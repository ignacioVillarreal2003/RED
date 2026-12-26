import { Component, computed, signal } from '@angular/core';
import { parse6, zip6 } from '../core/ipv6';

export interface Kind { n: string; rule: string; src: boolean; dst: boolean; far: string; x: string; bits: number }
/** Clasifica una dirección por sus primeros bits, no por cómo se ve escrita. */
export function kind6(h: string[]): Kind {
  const v = parseInt(h[0], 16), all = h.join(''), z = (n: number) => /^0*$/.test(all.slice(0, n));
  const k = (n: string, rule: string, bits: number, src: boolean, dst: boolean, far: string, x: string): Kind => ({ n, rule, bits, src, dst, far, x });
  if (z(32)) return k('Sin especificar', '::/128', 128, true, false, 'Ninguna parte', 'Significa «todavía no tengo dirección». Un equipo la usa como origen mientras comprueba que la suya esté libre. Nunca es un destino.');
  if (z(31) && all[31] === '1') return k('Bucle local', '::1/128', 128, true, true, 'El propio equipo', 'Como 127.0.0.1. En IPv4 hay millones de direcciones de bucle; en IPv6, una sola.');
  if (z(20) && h[5] === 'ffff') return k('IPv4 integrada', '::ffff:0:0/96', 96, false, false, 'No viaja por la red', 'Una dirección IPv4 escrita como IPv6. La usan los programas por dentro para tratar igual a las dos versiones.');
  if (v >> 8 === 0xff) return k('Multidifusión', 'ff00::/8', 8, false, true, ['', 'El propio equipo', 'El enlace', '', '', 'El sitio', '', '', 'La organización', '', '', '', '', '', 'Toda Internet', ''][v & 15] || 'Según su alcance', 'Es un grupo, y nunca aparece como origen. El cuarto dígito dice hasta dónde llega: 2 es el enlace, 5 el sitio y e, el mundo.');
  if (v >> 6 === 0x3fa) return k('Enlace local', 'fe80::/10', 10, true, true, 'Solo su enlace', all.slice(4, 16) === '000000000000' ? 'Toda interfaz con IPv6 tiene una. Ningún router la deja pasar a otra red.' : 'Por los primeros 10 bits es de enlace local. Pero la norma pide que los 54 siguientes sean ceros, así que en la práctica todas empiezan con fe80:: y esta no debería existir.');
  if (v >> 9 === 0x7e) return k('Local única', 'fc00::/7', 7, true, true, 'La organización', v >> 8 === 0xfd ? 'Para uso interno. No se enruta en Internet. Los 40 bits que siguen a fd se eligen al azar, para no chocar con otra organización.' : 'Pertenece al rango local, pero la mitad que empieza con fc está reservada. Las que se usan empiezan con fd.');
  if (h[0] === '2001' && h[1] === '0db8') return k('Global, para documentación', '2001:db8::/32', 32, true, true, 'Ejemplos y laboratorios', 'Tiene la forma de una dirección global y está reservada para ejemplos, como los de este curso. En Internet no se enruta.');
  if (v === 0x3fff && h[1][0] === '0') return k('Global, para documentación', '3fff::/20', 20, true, true, 'Ejemplos y laboratorios', 'Es el segundo rango reservado para ejemplos, más grande que 2001:db8::/32. En Internet no se enruta.');
  if (v >> 13 === 1) return k('Unidifusión global', '2000::/3', 3, true, true, 'Toda Internet', 'Equivale a una dirección pública de IPv4. Las que se asignan hoy empiezan todas con los bits 001, es decir, con 2 o con 3.');
  return k('Sin asignar', 'ninguna regla', 0, false, false, 'Ninguna parte', 'Todavía no tiene un uso general. Casi todo el espacio de IPv6 está así, guardado para el futuro.');
}
const P = ['2001:db8:50:11::21', 'fe80::1', 'fd3a:91c4:7e20:5::30', 'ff02::1', '::1', '::', '2a03:7e40::25', 'febf::1'];
/** Escribe una dirección y descubre su tipo. */
@Component({
  selector: 'lab-kind-six',
  template: `<div class="lab"><label class="field"><span>Dirección IPv6</span><input class="num" type="text" autocomplete="off" spellcheck="false" maxlength="45" [value]="t()" (input)="t.set($any($event.target).value)"></label>
    <div class="row p" role="group" aria-label="Ejemplos">@for (p of P; track p) { <button class="btn num" type="button" [attr.aria-pressed]="t() === p" (click)="t.set(p)">{{ p }}</button> }</div>
    @if (r(); as k) {
      <p class="b num" role="img" [attr.aria-label]="'Primeros 16 bits: ' + bin()">@for (b of bin(); track $index) { <i [class.on]="$index < k.bits" [class.gap]="$index % 4 === 0 && $index">{{ b }}</i> }</p>
      <dl><div><dt>Tipo</dt><dd>{{ k.n }}</dd></div><div><dt>Regla</dt><dd class="num">{{ k.rule }}</dd></div><div><dt>Alcance</dt><dd>{{ k.far }}</dd></div><div><dt>¿Puede ser origen?</dt><dd>{{ k.src ? 'Sí' : 'No' }}</dd></div><div><dt>¿Y destino?</dt><dd>{{ k.dst ? 'Sí' : 'No' }}</dd></div></dl>
      <p class="say" aria-live="polite"><strong class="num">{{ short() }}</strong> {{ k.x }}</p>
    } @else { <p class="say bad" aria-live="polite">{{ err() }}</p> }</div>`,
  styles: `.p{gap:.5rem;margin:.8rem 0 1.2rem}.b{display:flex;flex-wrap:wrap;gap:3px;font-size:1.1rem}.b i{font-style:normal;width:1.35em;text-align:center;border-radius:5px;background:var(--bg);border:1px solid var(--line);color:var(--ink-2)}.b i.on{background:var(--acc);border-color:var(--acc);color:var(--bg)}.b i.gap{margin-left:.5rem}dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:.8rem 1.2rem;margin:1.2rem 0 0}dt{margin:0;font-weight:400;font-size:.93rem;color:var(--ink-2)}dd{margin:0;font-weight:600}.say strong{overflow-wrap:anywhere}.bad{color:var(--bad)}@media(max-width:680px){.b{font-size:.93rem;gap:2px}.b i.gap{margin-left:.25rem}}`,
})
export class KindSixLab {
  protected readonly P = P;
  protected readonly t = signal(P[0]);
  private readonly p = computed(() => parse6(this.t()));
  protected readonly err = computed(() => { const p = this.p(); return 'e' in p ? p.e : ''; });
  protected readonly r = computed(() => { const p = this.p(); return 'h' in p ? kind6(p.h) : null; });
  protected readonly bin = computed(() => { const p = this.p(); return 'h' in p ? parseInt(p.h[0], 16).toString(2).padStart(16, '0') : ''; });
  protected readonly short = computed(() => { const p = this.p(); return 'h' in p ? zip6(p.h) + '.' : ''; });
}
