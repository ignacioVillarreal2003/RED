import { Component, computed, signal } from '@angular/core';

/** Salida de show ipv6 neighbors: dirección, edad, MAC, estado e interfaz. */
export const TB: string[][] = [
  ['2001:DB8:50:11::21', '0', '5c60.ba10.0021', 'REACH', 'Gi0/0/0'], ['2001:DB8:50:11::30', '42', '0017.c82a.0030', 'STALE', 'Gi0/0/0'], ['2001:DB8:50:11::66', '0', '-', 'INCMP', 'Gi0/0/0'],
  ['FE80::5E60:BAFF:FE10:21', '0', '5c60.ba10.0021', 'REACH', 'Gi0/0/0'], ['2001:DB8:50:100::5', '-', '0050.56a1.0005', 'REACH', 'Gi0/0/1'],
];
const Q: { q: string; a: number[]; why: string }[] = [
  { q: 'Hay dos líneas que son el mismo equipo. Toca una.', a: [0, 3], why: 'La MAC es la misma: 5c60.ba10.0021. Una es su dirección global y la otra, la de enlace local.' },
  { q: 'R1 está buscando a alguien y todavía no recibió respuesta. ¿A quién?', a: [2], why: 'INCMP significa incompleta: hay una pregunta en curso y ninguna MAC. Si se queda así, la dirección no está en uso o el equipo está apagado.' },
  { q: '¿De qué vecino no hay noticias hace un buen rato?', a: [1], why: 'La edad se mide en minutos. Lleva 42 sin confirmarse y pasó a STALE. No es un error: se comprobará cuando haga falta.' },
  { q: 'Una de las entradas la escribió una persona. ¿Cuál?', a: [4], why: 'El guion en la edad indica que es estática: no envejece. Si alguien cambia la tarjeta de ese servidor, habrá que corregirla a mano.' },
  { q: '¿Qué vecino está en otra red que los demás?', a: [4], why: 'Está detrás de Gi0/0/1. R1 tiene vecinos en cada una de sus interfaces, y la tabla los reúne a todos.' },
];
/** Preguntas que se contestan tocando una línea de la tabla. */
@Component({
  selector: 'lab-nd-read',
  template: `<div class="lab"><p class="q" aria-live="polite"><b class="num">{{ i() + 1 }} de {{ Q.length }}</b> {{ Q[i()].q }}</p><p class="cmd num">R1# show ipv6 neighbors</p>
    <div class="sc" tabindex="0" role="region" aria-label="Salida del comando en R1"><div class="r hd num"><span>IPv6 Address</span><span>Age</span><span>Link-layer Addr</span><span>State</span><span>Interface</span></div>
    @for (r of TB; track r[0]; let k = $index) { <button type="button" class="r num" [class.ok]="done() && Q[i()].a.includes(k)" [class.no]="!done() && p() === k" (click)="p.set(k)">@for (c of r; track $index) { <span>{{ c }}</span> }</button> }</div>
    <p class="say" aria-live="polite">@if (done()) { <strong class="ok">Correcto.</strong> {{ Q[i()].why }} } @else if (p() >= 0) { <strong class="bad">Esa no.</strong> Compara columna por columna: edad, MAC y estado. } @else { Toca una línea de la tabla. }</p>
    <button class="btn" [class.pri]="done()" type="button" (click)="next()">{{ i() === Q.length - 1 ? 'Volver a empezar' : 'Siguiente pregunta' }}</button></div>`,
  styles: `.q{font-weight:600;line-height:1.45;min-height:4.5rem}.q b{display:block;color:var(--acc);font-size:.93rem}.cmd{color:var(--ink-2);margin-top:.6rem!important}.sc{overflow-x:auto;background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:.6rem;margin:.4rem 0 .8rem}.r{display:grid;grid-template-columns:15.5rem 2.5rem 9.5rem 4rem 5.8rem;gap:0 .7rem;min-width:42rem;width:100%;text-align:left;font-size:.92rem;font-weight:500;padding:.45rem .5rem;background:none;color:inherit;border:0;border-radius:6px}.r span:nth-child(2){text-align:right}.hd{color:var(--ink-2)}button.r{cursor:pointer;border-top:1px solid var(--line)}button.r:hover{background:var(--tint)}button.ok{background:var(--ok)!important;color:var(--bg)}button.no{background:var(--bad)!important;color:var(--bg)}.say{min-height:6rem}.say .ok{color:var(--ok)}.say .bad{color:var(--bad)}`,
})
export class NdReadLab {
  protected readonly TB = TB; protected readonly Q = Q; protected readonly i = signal(0); protected readonly p = signal(-1);
  protected readonly done = computed(() => Q[this.i()].a.includes(this.p()));
  protected next() { this.i.update(i => (i + 1) % Q.length); this.p.set(-1); }
}
