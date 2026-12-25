import { Component, computed, signal } from '@angular/core';

const F = [{ n: 'MAC de destino', v: 'BB:BB:BB:BB:BB:BB', l: 2 }, { n: 'MAC de origen', v: 'AA:AA:AA:AA:AA:AA', l: 2 }, { n: 'IP de origen', v: '10.0.0.1', l: 3 }, { n: 'IP de destino', v: '192.168.1.5', l: 3 }, { n: 'Datos', v: 'El mensaje', l: 0 }, { n: 'Tráiler', v: 'Control de errores', l: 0 }];
/** La misma trama vista por un switch y por un router. */
@Component({
  selector: 'lab-reader',
  template: `<div class="lab"><div class="row" role="group" aria-label="Quién la recibe"><button class="btn" type="button" [attr.aria-pressed]="!r()" (click)="r.set(false)">La recibe un switch</button><button class="btn" type="button" [attr.aria-pressed]="r()" (click)="r.set(true)">La recibe un router</button></div>
    <ul>@for (f of F; track f.n; let i = $index) { <li [class.on]="i === key()" [class.see]="i !== key() && sees(f.l, i)" [class.off]="!sees(f.l, i)"><span>{{ f.n }}</span>@if (i === 3 && r()) { <b class="num"><u>192.168.1</u>.5</b> } @else { <b class="num">{{ f.v }}</b> }</li> }</ul>
    <dl><div><dt>Lee hasta</dt><dd>{{ r() ? 'Capa 3, red' : 'Capa 2, enlace de datos' }}</dd></div><div><dt>Consulta</dt><dd>{{ r() ? 'Su tabla de enrutamiento' : 'Su tabla de direcciones MAC' }}</dd></div><div><dt>Al salir, la trama</dt><dd>{{ r() ? 'Es otra' : 'Es la misma' }}</dd></div></dl>
    <p class="say" aria-live="polite"><strong>{{ r() ? 'Decide con la IP de destino.' : 'Decide con la MAC de destino.' }}</strong> {{ r() ? 'Mira la MAC de destino solo para comprobar que la trama es para él. Luego la quita y busca la red 192.168.1.0 en su tabla.' : 'No sabe que adentro hay una dirección IP. También lee la MAC de origen, para aprender en qué puerto está ese equipo.' }}</p></div>`,
  styles: `ul{list-style:none;padding:0!important;margin:1.1rem 0!important;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.5rem}li{margin:0!important;padding:.7rem!important;border:2px solid var(--line);background:var(--bg);border-radius:10px;display:grid;line-height:1.4;min-width:0;transition:opacity .2s}li::before{content:none!important}li span{font-size:.88rem;color:var(--ink-2)}li b{font-size:.92rem;overflow-wrap:anywhere}.on{border-color:var(--acc);background:var(--tint)}.on b{color:var(--acc)}.see{border-color:var(--ink-2)}.off{opacity:.45}u{text-underline-offset:4px;text-decoration-thickness:2px}dl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.6rem;margin:0 0 1rem!important}dt{margin:0!important;font-weight:400!important;font-size:.9rem;color:var(--ink-2)}dd{margin:0!important;font-weight:600;line-height:1.35}@media(max-width:560px){ul{grid-template-columns:repeat(2,minmax(0,1fr))}dl{grid-template-columns:minmax(0,1fr)}}`,
})
export class ReaderLab {
  protected readonly F = F;
  protected readonly r = signal(false);
  protected readonly key = computed(() => (this.r() ? 3 : 0));
  protected sees(l: number, i: number) { return this.r() ? i === 0 || l === 3 : l === 2; }
}
