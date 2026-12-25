import { Component, computed, signal } from '@angular/core';

/** Vecino o no: la decisión que toma cada equipo antes de enviar. */
@Component({
  selector: 'lab-subnet',
  template: `<div class="lab"><div class="two"><label class="field"><span>Tercer número del destino <output>{{ c() }}</output></span><input type="range" min="0" max="3" [value]="c()" (input)="c.set(+$any($event.target).value)"></label><label class="field"><span>Cuarto número del destino <output>{{ d() }}</output></span><input type="range" min="1" max="254" [value]="d()" (input)="d.set(+$any($event.target).value)"></label></div>
    <div class="row" role="group" aria-label="Máscara"><span>Máscara</span>@for (m of [24, 16]; track m) { <button class="btn num" type="button" [attr.aria-pressed]="n() === m" (click)="n.set(m)">{{ m === 24 ? '255.255.255.0' : '255.255.0.0' }}</button> }</div>
    <div class="ip num">@for (r of rows(); track r.n) { <p>{{ r.n }}</p><div>@for (o of r.o; track $index; let i = $index) { <span [class.net]="i < n() / 8" [class.dif]="i < n() / 8 && o !== 168 && o !== 192 && !same()">{{ o }}</span> }</div> }</div>
    <p class="say" aria-live="polite">@if (d() === 10 && c() === 0) { <strong>Es tu propia dirección.</strong> Dos equipos con la misma dirección entrarían en conflicto. } @else if (same()) { <strong>Es un vecino.</strong> La parte de red coincide, así que el mensaje va directo, a través del switch. } @else { <strong>Está en otra red.</strong> La parte de red es diferente, así que el mensaje se entrega a la puerta de enlace, 192.168.0.1. }</p></div>`,
  styles: `.row{margin:1rem 0}.ip{display:grid;grid-template-columns:auto 1fr;gap:.5rem 1.2rem;align-items:center}.ip p{font:500 .97rem var(--sans)}.ip div{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;max-width:360px}.ip span{text-align:center;padding:.5rem 0;border:2px solid var(--line);border-radius:8px;background:var(--bg)}.ip .net{border-color:var(--acc);background:var(--tint)}.ip .dif{border-color:var(--bad);color:var(--bad)}@media(max-width:680px){.ip{grid-template-columns:1fr}}`,
})
export class SubnetLab {
  protected readonly c = signal(0);
  protected readonly d = signal(25);
  protected readonly n = signal(24);
  protected readonly same = computed(() => this.n() === 16 || this.c() === 0);
  protected readonly rows = computed(() => [{ n: 'Tu equipo', o: [192, 168, 0, 10] }, { n: 'Destino', o: [192, 168, this.c(), this.d()] }]);
}
