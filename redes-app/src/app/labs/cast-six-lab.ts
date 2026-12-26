import { Component, computed, signal } from '@angular/core';

const N = [{ n: 'PC2', a: '2001:db8:50:11::22', r: false }, { n: 'Impresora', a: '2001:db8:50:11::30', r: false }, { n: 'R1', a: 'fe80::1', r: true }, { n: 'R2', a: 'fe80::2', r: true }];
const S = [{ n: 'Servidor en Lagos', d: 3 }, { n: 'Servidor en Londres', d: 9 }, { n: 'Servidor en Tokio', d: 15 }];
const C = [
  { n: 'Unidifusión', to: '2001:db8:50:11::30', x: 'La dirección es de una sola interfaz. El paquete llega a la impresora y a nadie más.' },
  { n: 'Multidifusión, todos los nodos', to: 'ff02::1', x: 'PC1 envió un único paquete y lo procesan todos los que usan IPv6 en el enlace. Es lo más parecido a la difusión de IPv4.' },
  { n: 'Multidifusión, todos los routers', to: 'ff02::2', x: 'También es un solo paquete, y esta vez solo lo atienden los routers. La PC y la impresora no están en ese grupo.' },
  { n: 'Anycast', to: '2001:db8:53::53', x: '' },
];
/** Las tres clases de destino de IPv6: quién recibe el paquete en cada una. */
@Component({
  selector: 'lab-cast-six',
  template: `<div class="lab"><div class="row" role="group" aria-label="Clase de destino">@for (c of C; track c.n; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="k() === i" (click)="k.set(i)">{{ c.n }}</button> }</div>
    <p class="to">PC1 envía <b>un paquete</b> a <span class="num">{{ C[k()].to }}</span></p>
    <ul>@for (x of list(); track x.n) { <li [class.on]="x.on" [class.off]="x.down"><b>{{ x.n }}</b><span class="num">{{ x.a }}</span><em>{{ x.t }}</em></li> }</ul>
    @if (k() === 3) { <label class="check"><input type="checkbox" [checked]="off()" (change)="off.set(!off())">Apagar el servidor de Lagos</label> }
    <p class="say" aria-live="polite">{{ k() === 3 ? (off() ? 'Lagos dejó de anunciarse y los routers eligen el siguiente más cercano. PC1 no cambió nada: sigue usando la misma dirección.' : 'Los tres servidores tienen la misma dirección. PC1 no elige: los routers entregan el paquete en el más cercano según sus rutas.') : C[k()].x }}</p></div>`,
  styles: `.to{margin:1.1rem 0 .7rem!important;overflow-wrap:anywhere}ul{list-style:none;padding:0!important;margin:0 0 .8rem!important;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:.6rem}li{margin:0!important;padding:.75rem .9rem!important;border:2px solid var(--line);border-radius:10px;background:var(--bg);display:grid;gap:.15rem;transition:border-color .2s}li .num{font-size:.9rem;color:var(--ink-2);overflow-wrap:anywhere}em{font-style:normal;color:var(--ink-2);font-size:.95rem}li.on{border-color:var(--acc)}li.on em{color:var(--acc);font-weight:600}li.off{opacity:.5}`,
})
export class CastSixLab {
  protected readonly C = C;
  protected readonly k = signal(0); protected readonly off = signal(false);
  protected readonly list = computed(() => {
    const k = this.k();
    if (k === 3) { const w = S.findIndex((_, i) => !(i === 0 && this.off())); return S.map((s, i) => { const down = i === 0 && this.off(); return { n: s.n, a: `a ${s.d} saltos`, on: i === w, down, t: down ? 'Apagado' : i === w ? 'Lo recibe: es el más cercano' : 'No se entera' }; }); }
    return N.map((n, i) => { const on = k === 0 ? i === 1 : k === 1 || n.r; return { n: n.n, a: n.a, on, down: false, t: on ? 'Lo recibe' : k === 0 ? 'No es su dirección' : 'No pertenece al grupo' }; });
  });
}
