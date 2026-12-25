import { Component, computed, signal } from '@angular/core';
import { Player } from '../ui/player';

const D = [{ n: 'A H2', ip: '192.168.1.20' }, { n: 'A H3', ip: '192.168.2.50' }, { n: 'A todos', ip: '255.255.255.255' }, { n: 'A una red desconocida', ip: '172.30.4.4' }];
const N = [{ n: 'H1', a: '192.168.1.10', m: 'AA-AA' }, { n: 'H2', a: '192.168.1.20', m: 'BB-BB' }, { n: 'Router', a: '192.168.1.1 y red 192.168.2.0', m: '11-11 y 22-22' }, { n: 'H3', a: '192.168.2.50', m: 'CC-CC' }];
interface S { w: number[]; t: string; d: string; f: [string, string] | null; bad?: boolean }
/** Los videos del curso: H1 envía dentro de su red, a otra red, a todos y a una red sin ruta. */
@Component({
  selector: 'lab-trace',
  imports: [Player],
  template: `<div class="lab"><div class="row" role="group" aria-label="Destino">@for (x of D; track x.n; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="d() === i" (click)="d.set(i); at.set(0)">{{ x.n }}</button> }</div>
    <ol class="st">@for (n of N; track n.n; let i = $index) { <li [class.now]="cur().w.includes(i)" [class.lost]="cur().bad && cur().w.includes(i)"><b>{{ n.n }}</b><span class="num">{{ n.a }}</span><span class="num">MAC {{ n.m }}</span></li> }</ol>
    <div class="f" [class.no]="!cur().f"><p>{{ cur().f ? 'Trama' : 'Todavía sin trama' }}</p><dl><div><dt>MAC de destino</dt><dd class="num m">{{ cur().f?.[1] ?? '?' }}</dd></div><div><dt>MAC de origen</dt><dd class="num m">{{ cur().f?.[0] ?? '?' }}</dd></div><div><dt>IP de origen</dt><dd class="num">192.168.1.10</dd></div><div><dt>IP de destino</dt><dd class="num">{{ D[d()].ip }}</dd></div></dl></div>
    <app-player [total]="steps().length" [(at)]="at" [delay]="3400" />
    <p class="say" aria-live="polite"><strong [class.bad]="cur().bad">{{ cur().t }}</strong> {{ cur().d }}</p></div>`,
  styles: `.st{list-style:none;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.5rem;padding:0!important;margin:1rem 0!important}.st li{margin:0!important;border:2px solid var(--line);background:var(--bg);border-radius:10px;padding:.6rem .7rem!important;display:grid;line-height:1.35;align-content:start;min-width:0}.st li::before{content:none!important}.st span{font-size:.8rem;color:var(--ink-2)}.st .now{border-color:var(--acc);background:var(--tint)}.st .lost{border-color:var(--bad);background:var(--bg)}.f{border:3px solid var(--acc);border-radius:14px;padding:.8rem;margin-bottom:1rem}.f.no{border-style:dashed;border-color:var(--ink-2)}.f>p{margin:0 0 .5rem!important;font-weight:650}dl{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.5rem;margin:0!important}dl div{background:var(--bg);border-radius:8px;padding:.6rem .7rem;min-width:0}dt{margin:0!important;font-weight:400!important;font-size:.86rem;color:var(--ink-2)}dd{margin:0!important;font-size:.92rem;font-weight:650}.m{color:var(--acc)}.say .bad{color:var(--bad)}@media(max-width:820px){dl{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:620px){.st{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:360px){dd{font-size:.76rem;letter-spacing:-.03em}dl div{padding:.5rem .4rem}.st span{font-size:.72rem;letter-spacing:-.03em}}`,
})
export class TraceLab {
  protected readonly D = D; protected readonly N = N;
  protected readonly d = signal(1);
  protected readonly at = signal(0);
  protected readonly steps = computed<S[]>(() => {
    const d = this.d();
    if (d === 0) return [
      { w: [0], t: '¿Está en mi red?', d: 'H1 usa su máscara, 255.255.255.0. Los dos empiezan con 192.168.1: son vecinos.', f: null },
      { w: [0], t: '¿Cuál es su MAC?', d: 'La busca en su tabla ARP: 192.168.1.20 es BB-BB. Si no estuviera, la preguntaría con ARP.', f: ['AA-AA', 'BB-BB'] },
      { w: [1], t: 'Entrega directa.', d: 'El switch la lleva a H2. El router no participó.', f: ['AA-AA', 'BB-BB'] }];
    if (d === 2) return [
      { w: [0], t: 'Para todos.', d: 'Con 255.255.255.255 no hay nada que averiguar. La MAC de destino también es la de difusión.', f: ['AA-AA', 'FF-FF'] },
      { w: [1, 2], t: 'Llega a toda la red.', d: 'La reciben H2 y también el router, que es un equipo más de esa red.', f: ['AA-AA', 'FF-FF'] },
      { w: [2], t: 'El router no la reenvía.', d: 'H3 nunca se entera. La difusión termina en la interfaz del router.', f: ['AA-AA', 'FF-FF'] }];
    const far: S[] = [
      { w: [0], t: '¿Está en mi red?', d: 'No empieza con 192.168.1. H1 no sabe dónde queda, y no le hace falta: se lo dará a la puerta de enlace.', f: null },
      { w: [0], t: '¿Cuál es la MAC del router?', d: 'La puerta de enlace es 192.168.1.1. Su MAC, según la tabla ARP, es 11-11.', f: ['AA-AA', '11-11'] },
      { w: [2], t: 'El router acepta la trama.', d: 'La MAC de destino es la suya. Quita el encabezado Ethernet y mira la IP de destino.', f: ['AA-AA', '11-11'] }];
    return d === 1 ? [...far,
      { w: [2], t: 'Consulta la tabla de enrutamiento.', d: 'La red 192.168.2.0 está conectada en FastEthernet 0/2. Como llega a ella directamente, busca la MAC de H3 en su propia tabla ARP.', f: null },
      { w: [2], t: 'Arma otra trama.', d: 'El origen es 22-22, la MAC de su interfaz de salida. El destino es CC-CC. Las IP no cambiaron.', f: ['22-22', 'CC-CC'] },
      { w: [3], t: 'H3 lo recibe.', d: 'La MAC es la suya y la IP también. Recién ahora el paquete llegó a su destino.', f: ['22-22', 'CC-CC'] }]
      : [...far, { w: [2], t: 'No hay ruta.', d: 'Su tabla solo tiene 192.168.1.0 y 192.168.2.0. Sin una ruta predeterminada, descarta el paquete. Suele avisarle a H1 que el destino es inaccesible.', f: null, bad: true }];
  });
  protected readonly cur = computed(() => this.steps()[Math.min(this.at(), this.steps().length - 1)]);
}
