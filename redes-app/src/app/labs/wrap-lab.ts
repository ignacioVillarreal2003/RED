import { Component, computed, signal } from '@angular/core';

type Fld = [name: string, bytes: number, why: string];
const M: { n: string; pre: Fld[]; post: Fld[]; t: string }[] = [
  { n: 'Por cable', pre: [['MAC de destino', 6, 'la tarjeta que recibe'], ['MAC de origen', 6, 'la tarjeta que envía'], ['Tipo', 2, 'qué hay adentro']], post: [['FCS', 4, 'control de errores']], t: 'Bastan dos direcciones, porque un cable une exactamente dos puertos.' },
  { n: 'Por Wi-Fi', pre: [['Control', 2, 'tipo de trama, cifrado, ahorro de energía'], ['Duración', 2, 'cuánto tiempo se reserva el aire'], ['MAC del receptor', 6, 'el punto de acceso'], ['MAC del emisor', 6, 'la tableta'], ['MAC de destino', 6, 'el router'], ['Secuencia', 2, 'para no aceptar repetidas'], ['Tipo', 8, 'qué hay adentro']], post: [['FCS', 4, 'control de errores']], t: 'Hacen falta tres direcciones: el mensaje va al router, pero lo recibe primero el punto de acceso. Además, hay que pedir turno y numerar, porque el aire se comparte y se pierden más tramas.' },
];
/** El mismo paquete en una trama Ethernet y en una Wi-Fi. */
@Component({
  selector: 'lab-wrap',
  template: `<div class="lab"><div class="row" role="group" aria-label="Medio">@for (m of M; track m.n; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="i === k()" (click)="k.set(i)">{{ m.n }}</button> }</div>
    <div class="f"><p>{{ k() ? 'Trama Wi-Fi' : 'Trama Ethernet' }}</p><dl>@for (f of m().pre; track f[0]) { <div><dt>{{ f[0] }}</dt><dd>{{ f[2] }}</dd></div> }</dl>
      <div class="in"><b>Paquete IP: el mismo en los dos casos</b><span>De la PC o tableta de Kishori al servidor de registros</span><span>«Mostrar la ficha del paciente 12»</span></div>
      <dl>@for (f of m().post; track f[0]) { <div><dt>{{ f[0] }}</dt><dd>{{ f[2] }}</dd></div> }</dl></div>
    <p class="say" aria-live="polite"><strong>{{ sum() }} bytes de sobre.</strong> {{ m().t }}</p></div>`,
  styles: `.f{border:2px solid var(--acc);border-radius:12px;padding:1rem;margin-top:1.1rem;display:grid;gap:.8rem}.f>p{font-weight:650}dl{display:flex;flex-wrap:wrap;gap:6px;margin:0!important}dl div{flex:1 1 8.5rem;background:var(--bg);border-radius:8px;padding:.5rem .7rem}dt{margin:0!important;line-height:1.3}dd{margin:0!important;color:var(--ink-2);font-size:.92rem;line-height:1.35}.in{display:grid;background:var(--acc);color:var(--bg);border-radius:8px;padding:.9rem 1rem;line-height:1.45}`,
})
export class WrapLab {
  protected readonly M = M;
  protected readonly k = signal(0);
  protected readonly m = computed(() => M[this.k()]);
  protected readonly sum = computed(() => [...this.m().pre, ...this.m().post].reduce((a, f) => a + f[1], 0));
}
