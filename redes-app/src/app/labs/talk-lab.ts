import { Component, computed, signal } from '@angular/core';

/** `s`: quién habla; `m`: cómo lo hace, cuando no es la voz. */
interface Line { s: 0 | 1; t: string; m?: string }
const T: { n: string; w: [string, string]; l: Line[]; d: string }[] = [
  { n: 'Método', w: ['Él', 'Ella'], d: 'Tardaron cuatro mensajes en encontrar un medio que los dos puedan usar. Todavía no hablaron del tema que los reunió.', l: [
    { s: 0, m: 'Con señas', t: 'Hola, ¿me ayudas?' }, { s: 1, m: 'En una nota', t: 'Lo siento, no entiendo el lenguaje de señas.' }, { s: 1, m: 'En una nota', t: '¿Podemos usar notas escritas?' }, { s: 0, m: 'En una nota', t: 'Sí, está bien.' }] },
  { n: 'Idioma', w: ['Él', 'Ella'], d: 'Cada uno dice lo que sabe hacer y eligen lo que tienen en común. Los dispositivos negocian del mismo modo.', l: [
    { s: 0, t: 'Hablo japonés e inglés.' }, { s: 1, t: 'Hablo español e inglés.' }, { s: 0, t: '¡Entonces nos podemos comunicar en inglés!' }] },
  { n: 'Confirmación', w: ['Cliente', 'Vendedora'], d: 'La vendedora repite el pedido para comprobar que lo entendió. Si hubiera oído «trece camisas», el error aparecería aquí y no en la entrega.', l: [
    { s: 0, t: 'Quisiera tres camisas negras, talla mediana.' }, { s: 1, t: 'Entiendo: tres camisas negras medianas.' }, { s: 0, t: 'Sí, correcto. Gracias.' }] },
];
/** Los tres acuerdos previos a una conversación. */
@Component({
  selector: 'lab-talk',
  template: `<div class="lab"><div class="row" role="group" aria-label="Acuerdo">@for (t of T; track t.n; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="i === k()" (click)="k.set(i)">{{ t.n }}</button> }</div>
    <ol>@for (l of c().l; track l.t) { <li [class.r]="l.s"><span>{{ c().w[l.s] }}{{ l.m ? ', ' + l.m.toLowerCase() : '' }}</span><p>{{ l.t }}</p></li> }</ol>
    <p class="say" aria-live="polite"><strong>{{ c().n }}.</strong> {{ c().d }}</p></div>`,
  styles: `ol{list-style:none;margin:1.2rem 0 0!important;padding:0!important;display:grid;gap:.7rem;min-height:19rem;align-content:start}li{justify-self:start;max-width:min(24rem,86%);margin:0!important;padding:0!important}li p{background:var(--bg);border-radius:4px 14px 14px;padding:.7rem 1rem}li span{font-size:.9rem;color:var(--ink-2)}
    .r{justify-self:end;text-align:right}.r p{background:var(--acc);color:var(--bg);border-radius:14px 4px 14px 14px;text-align:left}`,
})
export class TalkLab {
  protected readonly T = T;
  protected readonly k = signal(0);
  protected readonly c = computed(() => T[this.k()]);
}
