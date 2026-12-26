import { Component, computed, signal } from '@angular/core';

export const M = { pc2: 'a4:bb:6d:20:00:22', imp: '00:17:c8:2a:00:30', r1: '70:79:b3:92:36:40' };
const D = [{ n: 'PC2', a: '2001:db8:50:11::22' }, { n: 'Impresora', a: 'fe80::30' }, { n: 'Servidor de la empresa', a: '2001:db8:50:100::5' }, { n: 'Un sitio de Internet', a: '2a03:7e40::25' }];
/** A quién busca PC1 para poder enviar la trama, y con qué MAC sale. */
export function who(d: number): { near: boolean; ask: string; mac: string; own: string; x: string } {
  if (d === 0) return { near: true, ask: D[0].a, mac: M.pc2, own: 'PC2', x: 'Los primeros 64 bits son los mismos que los de PC1. PC2 es un vecino y la trama va directamente a su tarjeta.' };
  if (d === 1) return { near: true, ask: D[1].a, mac: M.imp, own: 'la impresora', x: 'Una dirección fe80 está siempre en el mismo enlace. Se busca directamente, sin mirar nada más.' };
  return { near: false, ask: 'fe80::1', mac: M.r1, own: 'R1', x: (d === 2 ? 'La red termina en 100 y la de PC1, en 11. ' : 'Nada en común con la red de PC1. ') + 'El paquete viaja dentro de una trama para R1. La dirección IPv6 de destino no cambia.' };
}
/** Decidir a quién se le pide la MAC. */
@Component({
  selector: 'lab-ask-who',
  template: `<div class="lab"><p class="h">PC1, 2001:db8:50:11::21, envía un paquete a</p><div class="row" role="group" aria-label="Destino">@for (d of D; track d.a; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="k() === i" (click)="k.set(i)">{{ d.n }}</button> }</div>
    <label class="check"><input type="checkbox" [checked]="c()" (change)="c.set(!c())">Ya habló con ese destino hace unos segundos</label>
    <ol><li><span>¿Es de su misma red?</span><b [class.ok]="r().near">{{ r().near ? 'Sí' : 'No: hay que pasar por el router' }}</b></li>
      <li><span>Necesita la MAC de</span><b class="num">{{ r().ask }}</b></li>
      <li><span>Mira su caché de vecinos</span><b [class]="c() ? 'ok' : 'no'">{{ c() ? 'Está anotada' : 'No está' }}</b></li>
      <li><span>¿Pregunta?</span><b>{{ c() ? 'No hace falta' : 'Sí. El paquete espera' }}</b></li></ol>
    <dl class="num"><div><dt>Paquete IPv6 dirigido a</dt><dd>{{ D[k()].a }}</dd></div><div><dt>Trama dirigida a la MAC de {{ r().own }}</dt><dd class="hi">{{ r().mac }}</dd></div></dl>
    <p class="say" aria-live="polite">{{ r().x }}</p></div>`,
  styles: `.h{font-weight:600;margin:0 0 .5rem!important}.check{margin-top:.7rem}ol{list-style:none;padding:0!important;margin:.8rem 0 1.1rem!important;display:grid;gap:.4rem}li{margin:0!important;padding:.6rem .85rem!important;border:1px solid var(--line);border-radius:10px;background:var(--bg);display:grid;grid-template-columns:14rem 1fr;gap:0 1rem}li span{color:var(--ink-2)}li b{overflow-wrap:anywhere}.no{color:var(--p2)}dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:.7rem 1.4rem;margin:0}dt{margin:0;font-family:var(--sans);font-weight:400;font-size:.93rem;color:var(--ink-2)}dd{margin:0;overflow-wrap:anywhere}.hi{color:var(--acc)}@media(max-width:680px){li{grid-template-columns:1fr}}`,
})
export class AskWhoLab {
  protected readonly D = D; protected readonly k = signal(0); protected readonly c = signal(false);
  protected readonly r = computed(() => who(this.k()));
}
