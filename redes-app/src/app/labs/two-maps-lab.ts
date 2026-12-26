import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { ICONS, IconName } from '../ui/icons';

/** `p` y `l`: posición en el plano físico y en el lógico. `where`: lugar. `addr`: datos lógicos. */
export interface Spot { id: string; n: string; icon: IconName; p: [number, number]; l: [number, number]; where: string; addr: string }
export const SPOTS: Spot[] = [
  { id: 'net', n: 'Internet', icon: 'cloud', p: [395, 40], l: [320, 40], where: 'Fuera del edificio. El cable del proveedor entra por la sala de servidores.', addr: 'Todo lo que R1 alcanza por G0/0/0.' },
  { id: 'r1', n: 'R1', icon: 'router', p: [198, 110], l: [320, 210], where: 'Sala 114, rack 1, estante 1.', addr: 'Un puerto en cada una de las cinco redes, y otro hacia Internet.' },
  { id: 's1', n: 'S1', icon: 'switch', p: [146, 200], l: [205, 210], where: 'Sala 114, rack 1, estante 2.', addr: 'Red 10.50.10.0/24. Se une a R1 por G0/1.' },
  { id: 's2', n: 'S2', icon: 'switch', p: [198, 290], l: [320, 350], where: 'Sala 114, rack 1, estante 3.', addr: 'Red 10.50.11.0/24. Se une a R1 por G0/1.' },
  { id: 'web', n: 'Web', icon: 'server', p: [50, 110], l: [70, 90], where: 'Sala 114, rack 2, estante 1.', addr: '10.50.10.11, en el puerto F0/1 de S1.' },
  { id: 'mail', n: 'Correo', icon: 'server', p: [50, 200], l: [70, 210], where: 'Sala 114, rack 2, estante 2.', addr: '10.50.10.12, en el puerto F0/2 de S1.' },
  { id: 'file', n: 'Archivos', icon: 'server', p: [50, 290], l: [70, 330], where: 'Sala 114, rack 2, estante 3.', addr: '10.50.10.13, en el puerto F0/3 de S1.' },
  { id: 'pc', n: 'PC', icon: 'pc', p: [70, 420], l: [288, 422], where: 'Oficina de TI, sala 115, escritorio de la ventana.', addr: '10.50.11.20, en el puerto F0/1 de S2.' },
  { id: 'imp', n: 'Impresora', icon: 'printer', p: [178, 420], l: [366, 422], where: 'Oficina de TI, sala 115, junto a la puerta.', addr: '10.50.11.30, en el puerto F0/2 de S2.' },
  { id: 's3', n: 'S3', icon: 'switch', p: [370, 160], l: [450, 100], where: 'Cuarto de cableado 120, rack 1, estante 1.', addr: 'Red 10.50.100.0/24. Se une a R1 por G0/1.' },
  { id: 's4', n: 'S4', icon: 'switch', p: [370, 270], l: [450, 210], where: 'Cuarto de cableado 120, rack 1, estante 2.', addr: 'Red 10.50.101.0/24. Se une a R1 por G0/1.' },
  { id: 's5', n: 'S5', icon: 'switch', p: [370, 380], l: [450, 320], where: 'Cuarto de cableado 120, rack 1, estante 3.', addr: 'Red 10.50.102.0/24. Se une a R1 por G0/1.' },
  { id: 'a1', n: 'Aula 1', icon: 'laptop', p: [560, 110], l: [575, 100], where: 'Sala de capacitación 121.', addr: '10.50.100.20, en el puerto F0/1 de S3.' },
  { id: 'a2', n: 'Aula 2', icon: 'laptop', p: [560, 270], l: [575, 210], where: 'Sala de capacitación 122.', addr: '10.50.101.20, en el puerto F0/1 de S4.' },
  { id: 'a3', n: 'Aula 3', icon: 'laptop', p: [560, 420], l: [575, 320], where: 'Sala de capacitación 123.', addr: '10.50.102.20, en el puerto F0/1 de S5.' },
];
export const WIRES: [string, string][] = [['net', 'r1'], ['r1', 's1'], ['r1', 's2'], ['r1', 's3'], ['r1', 's4'], ['r1', 's5'], ['s1', 'web'], ['s1', 'mail'], ['s1', 'file'], ['s2', 'pc'], ['s2', 'imp'], ['s3', 'a1'], ['s4', 'a2'], ['s5', 'a3']];
/** Redes del plano lógico: nombre y recuadro. */
export const NETS: { n: string; r: [number, number, number, number] }[] = [
  { n: '10.50.10.0/24', r: [16, 34, 232, 352] }, { n: '10.50.11.0/24', r: [250, 304, 156, 192] }, { n: '10.50.100.0/24', r: [414, 50, 220, 100] }, { n: '10.50.101.0/24', r: [414, 160, 220, 100] }, { n: '10.50.102.0/24', r: [414, 270, 220, 100] },
];
const ROOMS: { n: string; r: [number, number, number, number] }[] = [
  { n: 'Servidores, sala 114', r: [10, 46, 226, 296] }, { n: 'Oficina de TI, 115', r: [10, 358, 226, 130] }, { n: 'Cableado, 120', r: [314, 96, 112, 336] }, { n: 'Sala 121', r: [490, 46, 140, 118] }, { n: 'Sala 122', r: [490, 206, 140, 118] }, { n: 'Sala 123', r: [490, 358, 140, 118] },
];
/** La misma red, dibujada por lugares y por redes. */
@Component({
  selector: 'lab-two-maps',
  template: `<div class="lab"><div class="row" role="group" aria-label="Diagrama"><button class="btn" type="button" [attr.aria-pressed]="!log()" (click)="go(false)">Físico</button><button class="btn" type="button" [attr.aria-pressed]="log()" (click)="go(true)">Lógico</button></div>
    <div class="sc" tabindex="0" role="region" aria-label="Diagrama de la red"><svg viewBox="0 0 640 500">
      @for (z of R; track z.n) { <g [style.opacity]="1 - k()"><rect class="z" [attr.x]="z.r[0]" [attr.y]="z.r[1]" [attr.width]="z.r[2]" [attr.height]="z.r[3]" rx="10" /><text class="zt" [attr.x]="z.r[0] + 10" [attr.y]="z.r[1] + 18">{{ z.n }}</text></g> }
      @for (z of N; track z.n) { <g [style.opacity]="k()"><rect class="z nt" [attr.x]="z.r[0]" [attr.y]="z.r[1]" [attr.width]="z.r[2]" [attr.height]="z.r[3]" rx="26" /><text class="zt" [attr.x]="z.r[0] + 16" [attr.y]="z.r[1] + (z.n.startsWith('10.50.11.') ? 182 : 20)">{{ z.n }}</text></g> }
      @for (w of W; track $index) { <line [class.on]="w.includes(sel())" [attr.x1]="at()[w[0]][0]" [attr.y1]="at()[w[0]][1]" [attr.x2]="at()[w[1]][0]" [attr.y2]="at()[w[1]][1]" /> }
      @for (s of S; track s.id) { <g class="d" role="button" tabindex="0" [class.on]="sel() === s.id" [attr.aria-pressed]="sel() === s.id" [attr.aria-label]="s.n" [attr.transform]="'translate(' + at()[s.id][0] + ' ' + at()[s.id][1] + ')'" (click)="sel.set(s.id)" (keydown.enter)="sel.set(s.id)" (keydown.space)="sel.set(s.id); $event.preventDefault()"><rect x="-21" y="-21" width="42" height="42" rx="10" /><path transform="translate(-14 -14) scale(.7)" [attr.d]="I[s.icon]" /><text y="36" text-anchor="middle">{{ s.n }}</text></g> }</svg></div>
    <p class="say" aria-live="polite"><strong>{{ cur().n }}.</strong> {{ log() ? cur().addr : cur().where }}</p></div>`,
  styles: `.sc{overflow-x:auto;margin-top:1rem}svg{display:block;width:100%;height:auto}.z{fill:color-mix(in oklab,var(--p2) 9%,transparent);stroke:var(--p2);stroke-opacity:.5}.nt{fill:color-mix(in oklab,var(--p1) 10%,transparent);stroke:var(--p1)}svg text{font-size:13px;font-weight:600}.zt{fill:var(--ink-2)}line{stroke:var(--ink-2);stroke-width:2;opacity:.7}line.on{stroke:var(--acc);stroke-width:4;opacity:1}
    .d{cursor:pointer;outline:none}.d rect{fill:var(--bg);stroke:var(--line);stroke-width:1.5}.d path{fill:none;stroke:var(--ink);stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}.d:hover rect,.d:focus-visible rect{stroke:var(--acc)}.d.on rect{stroke:var(--acc);stroke-width:3.5}.d text{paint-order:stroke;stroke:var(--soft);stroke-width:4px}@media(max-width:680px){svg{min-width:600px}}`,
})
export class TwoMapsLab {
  protected readonly I = ICONS;
  protected readonly S = SPOTS;
  protected readonly W = WIRES;
  protected readonly N = NETS;
  protected readonly R = ROOMS;
  protected readonly log = signal(false);
  protected readonly k = signal(0);
  protected readonly sel = signal('s3');
  protected readonly cur = computed(() => SPOTS.find(s => s.id === this.sel())!);
  protected readonly at = computed(() => { const k = this.k(), e = k * k * (3 - 2 * k); return Object.fromEntries(SPOTS.map(s => [s.id, [0, 1].map(i => s.p[i] + (s.l[i] - s.p[i]) * e)])) as Record<string, number[]>; });
  private id = 0;
  constructor() { inject(DestroyRef).onDestroy(() => cancelAnimationFrame(this.id)); }
  protected go(log: boolean) {
    this.log.set(log); cancelAnimationFrame(this.id); const end = log ? 1 : 0;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { this.k.set(end); return; }
    let last = performance.now();
    const f = (t: number) => { const d = (t - last) / 800; last = t; this.k.update(k => (log ? Math.min(1, k + d) : Math.max(0, k - d))); if (this.k() !== end) this.id = requestAnimationFrame(f); };
    this.id = requestAnimationFrame(f);
  }
}
