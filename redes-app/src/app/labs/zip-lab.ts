import { Component, computed, signal } from '@angular/core';
import { parse6, strip6, zeros6, zip6 } from '../core/ipv6';

const EX = ['2001:0db8:0000:1111:0000:0000:0000:0200', '2001:0db8:0000:0000:ab00:0000:0000:0000', 'fe80:0000:0000:0000:0123:4567:89ab:cdef', '::1', '2001:db8::abcd::1234'];
/** Aplica las dos reglas a cualquier dirección. */
@Component({
  selector: 'lab-zip',
  template: `<div class="lab"><label class="field"><span>Dirección IPv6, larga o abreviada</span><input class="num" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="60" [value]="t()" (input)="t.set($any($event.target).value)"></label>
    <div class="row e" role="group" aria-label="Ejemplos">@for (e of EX; track e; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="t() === e" (click)="t.set(e)">{{ i === 4 ? 'Con un error' : 'Ejemplo ' + (i + 1) }}</button> }</div>
    @if (h(); as h) { <div class="g num" aria-hidden="true">@for (q of h; track $index; let i = $index) { <span [class.z]="run(i)"><i>{{ q.slice(0, 4 - cut(q).length) }}</i>{{ cut(q) }}</span> }</div>
      <dl><div><dt>Formato preferido, {{ full().length }} caracteres</dt><dd class="num">{{ full() }}</dd></div><div><dt>Regla 1: sin ceros iniciales, {{ one().length }}</dt><dd class="num">{{ one() }}</dd></div><div><dt>Regla 2: dos puntos dobles, {{ two().length }}</dt><dd class="num r">{{ two() }}</dd></div></dl> }
    <p class="say" aria-live="polite">@if (err()) { <strong class="bad">No es válida.</strong> {{ err() }} } @else { {{ msg() }} }</p></div>`,
  styles: `.e{margin:.9rem 0}.g{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:5px;margin:1.1rem 0}.g span{background:var(--bg);border:2px solid var(--line);border-radius:7px;text-align:center;padding:.45rem 0;font-size:1.08rem;font-weight:650}.g i{font-style:normal;font-weight:400;color:var(--ink-2);opacity:.75;text-decoration:line-through}.g .z{border-color:var(--p2);background:color-mix(in oklab,var(--p2) 20%,var(--bg))}dl{display:grid;gap:.7rem;margin:0 0 1rem!important}dt{margin:0!important;font-weight:400!important;font-size:.93rem;color:var(--ink-2)}dd{margin:0!important;font-size:1.05rem;overflow-wrap:anywhere;line-height:1.4}.r{font-weight:700;font-size:1.3rem;color:var(--acc)}.say .bad{color:var(--bad)}@media(max-width:680px){.g{grid-template-columns:repeat(4,minmax(0,1fr))}}`,
})
export class ZipLab {
  protected readonly EX = EX;
  protected readonly cut = strip6;
  protected readonly t = signal(EX[0]);
  private readonly p = computed(() => parse6(this.t()));
  protected readonly h = computed(() => { const p = this.p(); return 'h' in p ? p.h : null; });
  protected readonly err = computed(() => { const p = this.p(); return 'e' in p ? p.e : ''; });
  protected readonly full = computed(() => (this.h() ?? []).join(':'));
  protected readonly one = computed(() => (this.h() ?? []).map(strip6).join(':'));
  protected readonly two = computed(() => zip6(this.h() ?? []));
  protected run(i: number) { const [a, n] = zeros6(this.h()!); return i >= a && i < a + n; }
  protected readonly msg = computed(() => {
    const h = this.h()!, [a, n] = zeros6(h), rest = h.filter((q, i) => q === '0000' && (i < a || i >= a + n)).length;
    if (!n) return rest ? 'Hay ceros, pero no dos hextetos seguidos. La recomendación es escribir 0 y no usar ::.' : 'No hay hextetos en cero, así que la segunda regla no se aplica.';
    if (n === 8) return 'Todos los hextetos son cero. La dirección entera se escribe con ::.';
    return `Los dos puntos dobles reemplazan ${n} hextetos en cero.${rest ? ` ${rest === 1 ? 'El otro se escribe' : 'Los otros ' + rest + ' se escriben'} como 0, porque :: solo se usa una vez.` : ''}`;
  });
}
