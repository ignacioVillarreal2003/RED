import { Component, computed, signal } from '@angular/core';
import { ICONS } from '../ui/icons';

const N: Record<string, [number, number, 'pc' | 'router' | 'server', string]> = { a: [45, 130, 'pc', 'Origen'], r1: [165, 130, 'router', 'R1'], r2: [320, 45, 'router', 'R2'], r3: [320, 215, 'router', 'R3'], r4: [475, 130, 'router', 'R4'], b: [595, 130, 'server', 'Destino'] };
/** Malla de routers: al cortar enlaces se calcula otra ruta. */
@Component({
  selector: 'lab-route',
  template: `<div class="lab"><div class="sc"><svg viewBox="0 0 640 270" role="group" aria-label="Malla de cuatro routers">
      @for (l of links; track l; let i = $index) { <g [class.cut]="cut().has(l)" [class.hot]="onPath(l)" [attr.role]="fixed(l) ? null : 'button'" [attr.tabindex]="fixed(l) ? null : 0" [attr.aria-label]="'Enlace ' + l.toUpperCase().replace('-', ' con ')" [attr.aria-pressed]="fixed(l) ? null : cut().has(l)" (click)="flip(l)" (keydown.enter)="flip(l)" (keydown.space)="flip(l); $event.preventDefault()">
        <line class="hit" [attr.x1]="P(l, 0)" [attr.y1]="P(l, 1)" [attr.x2]="P(l, 2)" [attr.y2]="P(l, 3)" /><line class="v" [attr.x1]="P(l, 0)" [attr.y1]="P(l, 1)" [attr.x2]="P(l, 2)" [attr.y2]="P(l, 3)" /></g> }
      @for (n of nodes; track n.id) { <g class="nd" [attr.transform]="'translate(' + n.x + ' ' + n.y + ')'"><circle r="27" /><path transform="translate(-20 -20)" [attr.d]="n.d" /><text y="44" text-anchor="middle">{{ n.label }}</text></g> }
    </svg></div><p class="say" aria-live="polite">@if (path(); as p) { <strong>Ruta: {{ show(p) }}.</strong> {{ p.length === 4 ? 'Es el camino con menos saltos.' : 'El camino corto no está disponible, así que los routers usan otro. El origen no se entera del cambio.' }} } @else { <strong>Sin ruta.</strong> Los cortes separaron la red en dos partes y ningún router puede entregar el mensaje. }</p>
    <div class="row"><button class="btn" type="button" [disabled]="!cut().size" (click)="cut.set(empty)">Reparar todos los enlaces</button></div></div>`,
  styles: `.sc{overflow-x:auto}svg{width:100%;min-width:520px;display:block}.hit{stroke:transparent;stroke-width:26}.v{stroke:var(--ink-2);stroke-width:2.4;transition:stroke .2s}g[role]{cursor:pointer;outline:none}g[role]:hover .v,g[role]:focus-visible .v{stroke:var(--acc);stroke-width:5}.hot .v{stroke:var(--acc);stroke-width:5}.cut .v{stroke:var(--bad);stroke-dasharray:3 9;stroke-width:2.4}.nd{pointer-events:none}.nd circle{fill:var(--bg);stroke:var(--line)}.nd path{fill:none;stroke:var(--ink);stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}svg text{font-size:14px;font-weight:600;paint-order:stroke;stroke:var(--soft);stroke-width:4px}.say{margin-bottom:1rem!important}`,
})
export class RouteLab {
  protected readonly links = ['a-r1', 'r1-r2', 'r1-r3', 'r1-r4', 'r2-r3', 'r2-r4', 'r3-r4', 'r4-b'];
  protected readonly nodes = Object.entries(N).map(([id, [x, y, i, label]]) => ({ id, x, y, label, d: ICONS[i] }));
  protected readonly empty = new Set<string>();
  protected readonly cut = signal(new Set<string>());
  protected readonly fixed = (l: string) => l === 'a-r1' || l === 'r4-b';
  protected readonly P = (l: string, k: number) => { const [a, b] = l.split('-'); return [N[a][0], N[a][1], N[b][0], N[b][1]][k]; };
  protected readonly path = computed(() => {
    const q = [['a']], seen = new Set(['a']);
    while (q.length) {
      const p = q.shift()!, u = p.at(-1)!;
      if (u === 'b') return p;
      for (const l of this.links) {
        if (this.cut().has(l)) continue;
        const [x, y] = l.split('-'), v = x === u ? y : y === u ? x : '';
        if (v && !seen.has(v)) { seen.add(v); q.push([...p, v]); }
      }
    }
    return null;
  });
  protected onPath(l: string) { const p = this.path() ?? [], [a, b] = l.split('-'); return p.some((x, i) => (x === a && p[i + 1] === b) || (x === b && p[i + 1] === a)); }
  protected show(p: string[]) { return p.map(x => N[x][3]).join(' → '); }
  protected flip(l: string) { if (!this.fixed(l)) this.cut.update(s => { const n = new Set(s); if (!n.delete(l)) n.add(l); return n; }); }
}
