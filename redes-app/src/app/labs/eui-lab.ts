import { Component, computed, signal } from '@angular/core';
import { zip6 } from '../core/ipv6';

/** EUI-64 modificado: parte la MAC, inserta fffe e invierte el séptimo bit. Recibe 12 dígitos. */
export function eui(mac: string) {
  const b = parseInt(mac.slice(0, 2), 16), f = (b ^ 2).toString(16).padStart(2, '0'), id = f + mac.slice(2, 6) + 'fffe' + mac.slice(6);
  return { before: b.toString(2).padStart(8, '0'), after: (b ^ 2).toString(2).padStart(8, '0'), first: f, h: id.match(/.{4}/g)! };
}
export const cleanMac = (s: string) => s.toLowerCase().replace(/[\s.:-]/g, '');
const P = ['fc:99:47:75:ce:e0', '70:79:b3:92:36:40', '02:00:5e:10:00:0a'];
/** De la MAC al identificador de interfaz, paso por paso. */
@Component({
  selector: 'lab-eui',
  template: `<div class="lab"><label class="field"><span>Dirección MAC</span><input class="num" type="text" autocomplete="off" spellcheck="false" maxlength="20" [value]="t()" (input)="t.set($any($event.target).value)"></label>
    <div class="row p" role="group" aria-label="Ejemplos">@for (p of P; track p) { <button class="btn num" type="button" [attr.aria-pressed]="t() === p" (click)="t.set(p)">{{ p }}</button> }</div>
    @if (r(); as x) {
      <ol><li><b>Parte la MAC por la mitad</b><p class="num d"><i class="a">{{ m().slice(0, 6) }}</i><i class="b">{{ m().slice(6) }}</i></p></li>
        <li><b>Inserta fffe en el medio</b><p class="num d"><i class="a">{{ m().slice(0, 6) }}</i><i class="f">fffe</i><i class="b">{{ m().slice(6) }}</i></p></li>
        <li><b>Invierte el séptimo bit</b><p class="num bits"><span>{{ m().slice(0, 2) }}</span>@for (c of x.before; track $index) { <i [class.on]="$index === 6">{{ c }}</i> }</p><p class="num bits"><span>{{ x.first }}</span>@for (c of x.after; track $index) { <i [class.on]="$index === 6">{{ c }}</i> }</p></li></ol>
      <dl class="num"><div><dt>ID de interfaz</dt><dd>{{ x.h.join(':') }}</dd></div><div><dt>Enlace local</dt><dd>{{ ll() }}</dd></div><div><dt>Global, con el prefijo de la oficina</dt><dd>{{ gua() }}</dd></div></dl>
      <p class="say" aria-live="polite">{{ x.before[6] === '0' ? 'El bit valía 0: es una MAC asignada por el fabricante. Al invertirlo queda en 1.' : 'El bit valía 1: es una MAC administrada localmente, como las que inventan los teléfonos o las máquinas virtuales. Al invertirlo queda en 0.' }}</p>
    } @else { <p class="say bad" aria-live="polite">Una MAC tiene 12 dígitos hexadecimales, del 0 al 9 y de la A a la F. Llevas {{ m().length }}.</p> }</div>`,
  styles: `.p{gap:.5rem;margin:.8rem 0 1.2rem}ol{list-style:none;padding:0!important;margin:0!important;counter-reset:p;display:grid;gap:1.1rem}li{margin:0!important;counter-increment:p}li>b::before{content:counter(p) '. ';color:var(--acc)}.d{display:flex;flex-wrap:wrap;gap:3px;margin-top:.4rem!important;font-size:1.2rem}i{font-style:normal}.d i{padding:.2rem .6rem;border-radius:6px;color:var(--bg)}.a{background:var(--p1)}.b{background:var(--ink-2)}.f{background:var(--p2)}.bits{display:flex;gap:3px;margin-top:.4rem!important;font-size:1.1rem}.bits span{width:2.2em;color:var(--ink-2)}.bits i{width:1.5em;text-align:center;border:1px solid var(--line);border-radius:5px;background:var(--bg)}.bits i.on{background:var(--acc);border-color:var(--acc);color:var(--bg)}dl{margin:1.3rem 0 0;display:grid;gap:.6rem}dt{margin:0;font-family:var(--sans);font-weight:400;font-size:.93rem;color:var(--ink-2)}dd{margin:0;overflow-wrap:anywhere}.bad{color:var(--bad)}`,
})
export class EuiLab {
  protected readonly P = P;
  protected readonly t = signal(P[0]);
  protected readonly m = computed(() => cleanMac(this.t()));
  protected readonly r = computed(() => /^[0-9a-f]{12}$/.test(this.m()) ? eui(this.m()) : null);
  protected readonly ll = computed(() => zip6(['fe80', '0000', '0000', '0000', ...this.r()!.h]));
  protected readonly gua = computed(() => zip6(['2001', '0db8', '0050', '0011', ...this.r()!.h]));
}
