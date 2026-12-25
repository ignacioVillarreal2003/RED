import { Component, computed, signal } from '@angular/core';

const T = [{ ip: '127.0.0.1', n: 'Tu propio equipo', l: 0 }, { ip: '192.168.0.25', n: 'Un vecino', l: 1 }, { ip: '192.168.0.1', n: 'El router', l: 2 }, { ip: '203.0.113.10', n: 'Un servidor en Internet', l: 3 }];
/** `f`: qué destinos dejan de responder. */
const F = [{ n: 'Nada', f: [] as number[] }, { n: 'El software de red', f: [0, 1, 2, 3] }, { n: 'El cable de tu equipo', f: [1, 2, 3] }, { n: 'El router', f: [2, 3] }, { n: 'La conexión del proveedor', f: [3] }];
/** Diagnóstico con ping, de adentro hacia afuera. */
@Component({
  selector: 'lab-ping',
  template: `<div class="lab"><label class="field"><span>Qué está roto</span><select [value]="k()" (change)="k.set(+$any($event.target).value); seen.set([])">@for (f of F; track f.n; let i = $index) { <option [value]="i" [selected]="i === k()">{{ f.n }}</option> }</select></label>
    <div class="t">@for (t of T; track t.ip; let i = $index) { <button class="btn" type="button" (click)="ping(i)"><span class="num">ping {{ t.ip }}</span><small>{{ t.n }}</small></button> }</div>
    <div class="c num" role="log" aria-live="polite">@for (i of seen(); track i) { <p>&gt; ping {{ T[i].ip }}</p><p [class]="ok(i) ? 'ok' : 'bad'">{{ ok(i) ? 'Respuesta desde ' + T[i].ip + ': bytes=32 tiempo' + ['<1ms', '=1ms', '=2ms', '=38ms'][i] : 'Sin respuesta. Perdidos = 4 (100%)' }}</p> } @empty { <p>Elige un destino para probar.</p> }</div>
    <p class="say">{{ msg() }}</p></div>`,
  styles: `.t{display:grid;grid-template-columns:repeat(4,1fr);gap:.5rem;margin:1rem 0}.t .btn{display:grid;gap:.1rem;text-align:left;line-height:1.3;height:auto;padding:.6rem .7rem;align-content:start}.t span{font-size:.86rem}small{font-weight:400;font-size:.88rem;color:var(--ink-2)}.c{background:var(--bg);border-radius:10px;padding:.9rem 1rem;min-height:15.5rem;font-size:.93rem;line-height:1.7}.c p{max-width:none}.ok{color:var(--ok)}.bad{color:var(--bad)}.say{margin-top:1rem!important}@media(max-width:780px){.t{grid-template-columns:1fr 1fr}}@media(max-width:420px){.t{grid-template-columns:repeat(2,minmax(0,1fr))}.t span{font-size:.78rem}.t .btn{padding:.6rem .5rem}}`,
})
export class PingLab {
  protected readonly T = T; protected readonly F = F;
  protected readonly k = signal(2);
  protected readonly seen = signal<number[]>([]);
  protected ok(i: number) { return !F[this.k()].f.includes(i); }
  protected ping(i: number) { this.seen.update(s => [...s.filter(x => x !== i), i]); }
  protected readonly msg = computed(() => {
    const s = this.seen();
    if (!s.length) return 'Empieza por 127.0.0.1 y avanza hacia afuera.';
    if (s.length < 4) return !this.ok(0) && s.includes(0) ? 'Ni siquiera se responde a sí mismo. El problema está en el software de red de tu equipo.' : 'Sigue probando. El punto donde deja de responder señala dónde está el problema.';
    return ['Todo responde: la red funciona.', 'Falla desde el primer paso. El cable y el router no tienen nada que ver.', 'Tu equipo se responde a sí mismo, pero no llega a nadie más. Mira la tarjeta, el cable o el puerto. Fíjate en que 127.0.0.1 no detectó la falla: nunca sale al cable.', 'Llegas al vecino y no al router. La red local está bien.', 'Todo bien hasta el router. El problema está afuera de tu casa.'][this.k()];
  });
}
