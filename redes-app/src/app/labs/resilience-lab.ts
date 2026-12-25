import { Component, computed, signal } from '@angular/core';

/** Qué deja de funcionar cuando se apaga un equipo en cada modelo. */
@Component({
  selector: 'lab-resilience',
  template: `<div class="lab two"><svg viewBox="0 0 320 290" role="group" aria-label="Equipos de la red">
      @for (l of lines(); track $index) { <line [class.x]="l.off" [attr.x1]="l.a[0]" [attr.y1]="l.a[1]" [attr.x2]="l.b[0]" [attr.y2]="l.b[1]" /> }
      @for (n of nodes(); track n.i) { <g role="button" tabindex="0" [attr.aria-pressed]="!off().has(n.i)" [attr.aria-label]="n.name + (off().has(n.i) ? ', apagado' : ', encendido')" [class.off]="off().has(n.i)" [class.srv]="n.srv" (click)="flip(n.i)" (keydown.enter)="flip(n.i)" (keydown.space)="flip(n.i); $event.preventDefault()"><circle [attr.cx]="n.p[0]" [attr.cy]="n.p[1]" [attr.r]="n.srv ? 32 : 23" /><text [attr.x]="n.p[0]" [attr.y]="n.p[1] + 5" text-anchor="middle">{{ n.srv ? 'Servidor' : n.i }}</text></g> }
    </svg><div class="c"><div class="row" role="group" aria-label="Modelo"><button class="btn" type="button" [attr.aria-pressed]="!p2p()" (click)="mode(false)">Con servidor</button><button class="btn" type="button" [attr.aria-pressed]="p2p()" (click)="mode(true)">Entre pares</button></div>
      <p class="r"><span class="num">{{ alive() }}</span> de {{ total() }} equipos encendidos pueden obtener archivos de otro</p><p aria-live="polite">{{ msg() }}</p><div class="row"><button class="btn" type="button" (click)="off.set(emptySet)" [disabled]="!off().size">Encender todos</button></div></div></div>`,
  styles: `svg{width:100%}line{stroke:var(--acc);stroke-width:1.8}line.x{stroke:var(--line);stroke-dasharray:4 5}g{cursor:pointer;outline:none}circle{fill:var(--bg);stroke:var(--ink);stroke-width:2}.srv circle{fill:var(--tint);stroke:var(--acc);stroke-width:3}.off circle{fill:var(--line);stroke:var(--ink-2);stroke-dasharray:4 4}g:focus-visible circle{stroke:var(--acc);stroke-width:5}svg text{font-size:13px;font-weight:600;pointer-events:none}.c{display:grid;gap:1.1rem;align-content:center}.r .num{font-size:1.9rem;color:var(--acc)}`,
})
export class ResilienceLab {
  protected readonly emptySet = new Set<number>();
  protected readonly p2p = signal(false);
  protected readonly off = signal(new Set<number>());
  protected readonly nodes = computed(() => {
    const ring = Array.from({ length: 6 }, (_, k) => { const a = (k / 6) * 2 * Math.PI - Math.PI / 2; return { i: k + 1, srv: false, name: `Equipo ${k + 1}`, p: [160 + 112 * Math.cos(a), 145 + 112 * Math.sin(a)] }; });
    return this.p2p() ? ring : [...ring, { i: 0, srv: true, name: 'Servidor', p: [160, 145] }];
  });
  protected readonly lines = computed(() => {
    const n = this.nodes(), o = this.off(), ring = n.filter(x => !x.srv);
    const pairs = this.p2p() ? ring.flatMap((a, i) => ring.slice(i + 1).map(b => [a, b])) : ring.map(a => [a, n[6]]);
    return pairs.map(([a, b]) => ({ a: a.p, b: b.p, off: o.has(a.i) || o.has(b.i) }));
  });
  protected readonly total = computed(() => 6 - [...this.off()].filter(i => i > 0).length);
  protected readonly alive = computed(() => (this.p2p() ? (this.total() > 1 ? this.total() : 0) : this.off().has(0) ? 0 : this.total()));
  protected readonly msg = computed(() => {
    if (!this.off().size) return 'Selecciona equipos del dibujo para apagarlos y observa quién se queda sin servicio.';
    if (this.p2p()) return 'Los demás siguen intercambiando entre sí. Lo que sí se pierde son los archivos que solo tenía el equipo apagado.';
    return this.off().has(0) ? 'Los equipos están bien y la red también, pero todo dependía del servidor. Eso es un punto único de falla.' : 'Apagar un cliente no afecta al resto: los archivos están en el servidor.';
  });
  protected mode(v: boolean) { this.p2p.set(v); this.off.set(new Set()); }
  protected flip(i: number) { this.off.update(s => { const n = new Set(s); if (!n.delete(i)) n.add(i); return n; }); }
}
