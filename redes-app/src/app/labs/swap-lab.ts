import { Component, computed, signal } from '@angular/core';

const A = [['Página web', 'HTTP', 'TCP'], ['Correo', 'SMTP', 'TCP'], ['Consulta de nombre', 'DNS', 'UDP']];
const I = ['IPv4', 'IPv6'], P = ['Ethernet', 'Wi-Fi', 'Red celular'];
/** Cambia la tecnología de una capa y muestra que las demás siguen igual. */
@Component({
  selector: 'lab-swap',
  template: `<div class="lab"><div class="t">
      <div class="r" style="--c:var(--p1)"><b>Aplicación</b><span>@for (a of A; track a[0]; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="i === a_()" (click)="a_.set(i); last.set(0)">{{ a[0] }}</button> }</span><em>{{ A[a_()][1] }}</em></div>
      <div class="r" style="--c:var(--p2)"><b>Transporte</b><span>Lo elige la aplicación</span><em>{{ A[a_()][2] }}</em></div>
      <div class="r" style="--c:var(--p3)"><b>Internet</b><span>@for (x of I; track x; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="i === i_()" (click)="i_.set(i); last.set(2)">{{ x }}</button> }</span><em>{{ I[i_()] }}</em></div>
      <div class="r" style="--c:var(--p4)"><b>Acceso a la red</b><span>@for (x of P; track x; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="i === p_()" (click)="p_.set(i); last.set(3)">{{ x }}</button> }</span><em>{{ P[p_()] }}</em></div></div>
    <p class="say" aria-live="polite">{{ msg() }}</p></div>`,
  styles: `.t{display:grid;gap:6px}.r{display:grid;grid-template-columns:8.5rem 1fr 7rem;gap:1rem;align-items:center;background:var(--bg);border-left:7px solid var(--c);border-radius:8px;padding:.7rem 1rem;min-height:4rem}.r span{display:flex;flex-wrap:wrap;gap:.4rem;color:var(--ink-2)}.r em{font:650 1rem var(--mono);color:var(--c);text-align:right}.btn{color:var(--ink)}.btn[aria-pressed='true']{background:var(--c);border-color:var(--c);color:var(--bg)}@media(max-width:680px){.r{grid-template-columns:1fr auto;gap:.5rem 1rem}.r span{grid-row:2;grid-column:1/-1}}`,
})
export class SwapLab {
  protected readonly A = A;
  protected readonly I = I;
  protected readonly P = P;
  protected readonly a_ = signal(0);
  protected readonly i_ = signal(0);
  protected readonly p_ = signal(0);
  protected readonly last = signal(-1);
  protected readonly msg = computed(() => [
    'Cambia una opción y fíjate en qué protocolos de la derecha se mueven.',
    `Ahora viaja ${A[this.a_()][1]}, que usa ${A[this.a_()][2]}. Los routers y los cables no necesitan saberlo: siguen entregando paquetes ${I[this.i_()]} por ${P[this.p_()]}.`,
    '',
    `La red usa ${I[this.i_()]}. ${A[this.a_()][1]} y ${A[this.a_()][2]} son los mismos, y ${P[this.p_()]} transporta cualquiera de las dos versiones.`,
    `Los bits salen por ${P[this.p_()]}. Todo lo que está encima queda igual, y por eso no hay que instalar otro navegador al cambiar de conexión.`,
  ][this.last() + 1]);
}
