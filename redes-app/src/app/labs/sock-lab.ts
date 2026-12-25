import { Component, computed, signal } from '@angular/core';

interface C { ip: string; p: number; d: number; who: string }
const S = '192.168.1.7', INIT: C[] = [{ ip: '192.168.1.5', p: 1099, d: 80, who: 'el navegador de la PC' }, { ip: '192.168.1.5', p: 1305, d: 21, who: 'el cliente FTP de la PC' }];
/** Cada conexión se distingue por su par de sockets. */
@Component({
  selector: 'lab-sock',
  template: `<div class="lab"><div class="row" role="group" aria-label="Abrir conexiones"><button class="btn" type="button" [disabled]="has('la segunda')" (click)="add({ ip: '192.168.1.5', p: 1102, d: 80, who: 'la segunda pestaña de la PC' })">Abrir otra pestaña</button><button class="btn" type="button" [disabled]="has('otra PC')" (click)="add({ ip: '192.168.1.9', p: 1099, d: 80, who: 'el navegador de otra PC' })">Otra PC, con el mismo puerto</button><button class="btn" type="button" (click)="reset()">Volver a empezar</button></div>
    <ul role="group" aria-label="Conexiones">@for (c of cs(); track c.who) { <li><button type="button" [attr.aria-pressed]="sel() === c.who" (click)="sel.set(c.who)"><span><small>Cliente</small><b class="num">{{ c.ip }}:<i>{{ c.p }}</i></b></span><span><small>Servidor</small><b class="num">{{ S }}:<i>{{ c.d }}</i></b></span></button></li> }</ul>
    <p class="say" aria-live="polite">@if (cur(); as c) { <strong>Respuesta para {{ c.ip }}:{{ c.p }}.</strong> La recibe {{ c.who }}. {{ why(c) }} } @else { Selecciona una conexión para ver a quién va la respuesta. }</p></div>`,
  styles: `ul{list-style:none;padding:0!important;margin:1.1rem 0!important;display:grid;gap:.5rem}li{margin:0!important;padding:0!important}li::before{content:none!important}li button{width:100%;display:grid;grid-template-columns:1fr 1fr;gap:.2rem 1rem;text-align:left;border:2px solid var(--line);background:var(--bg);border-radius:10px;padding:.6rem .9rem;min-width:0}li button:hover{border-color:var(--ink-2)}li [aria-pressed='true']{border-color:var(--acc);background:var(--tint)}span{display:grid;line-height:1.4;min-width:0}small{color:var(--ink-2);font-size:.86rem}b{font-size:1rem;font-weight:500}i{font-style:normal;font-weight:700;color:var(--acc)}@media(max-width:480px){li button{grid-template-columns:minmax(0,1fr)}}`,
})
export class SockLab {
  protected readonly S = S;
  protected readonly cs = signal(INIT);
  protected readonly sel = signal('');
  protected readonly cur = computed(() => this.cs().find(c => c.who === this.sel()));
  protected has(t: string) { return this.cs().some(c => c.who.includes(t)); }
  protected add(c: C) { this.cs.update(a => [...a, c]); this.sel.set(c.who); }
  protected reset() { this.cs.set(INIT); this.sel.set(''); }
  protected why(c: C) {
    if (c.who.includes('segunda')) return 'Las dos pestañas hablan con el mismo servidor y el mismo servicio. Lo único distinto es el puerto de origen.';
    if (c.who.includes('otra PC')) return 'Usa el mismo puerto de origen que la primera, el 1099. No hay confusión, porque la dirección IP es otra.';
    if (c.d === 21) return 'Las direcciones son las mismas que en la conexión web. Los puertos indican que es otra conversación.';
    return 'El puerto 1099 funciona como dirección de retorno dentro de la PC.';
  }
}
