import { Component, computed, signal } from '@angular/core';
import { ICONS } from '../ui/icons';

type Shape = 'estrella' | 'extendida' | 'bus' | 'anillo';
const T: Record<Shape, string> = { estrella: 'Estrella', extendida: 'Estrella extendida', bus: 'Bus', anillo: 'Anillo' }, L = 'ABCDEF';
/** Posición de los seis equipos y de los switches en cada forma. */
const POS: Record<Shape, { pc: [number, number][]; sw: [number, number][]; ln: [number | string, number | string][] }> = {
  estrella: { pc: [[110, 60], [320, 45], [530, 60], [530, 265], [320, 280], [110, 265]], sw: [[320, 162]], ln: [0, 1, 2, 3, 4, 5].map(i => [i, 's0']) },
  extendida: { pc: [[60, 60], [60, 162], [60, 265], [580, 60], [580, 162], [580, 265]], sw: [[205, 162], [320, 80], [435, 162]], ln: [[0, 's0'], [1, 's0'], [2, 's0'], [3, 's2'], [4, 's2'], [5, 's2'], ['s0', 's1'], ['s1', 's2']] },
  bus: { pc: [[80, 80], [176, 240], [272, 80], [368, 240], [464, 80], [560, 240]], sw: [], ln: [] },
  anillo: { pc: [[200, 55], [440, 55], [560, 162], [440, 270], [200, 270], [80, 162]], sw: [], ln: [0, 1, 2, 3, 4, 5].map(i => [i, (i + 1) % 6]) },
};
/** Quién recibe la señal en cada topología de LAN, y qué pasa cuando un equipo se apaga. */
@Component({
  selector: 'lab-lan-shape',
  template: `<div class="lab"><div class="row" role="group" aria-label="Topología">@for (t of ts; track t) { <button class="btn" type="button" [attr.aria-pressed]="t === s()" (click)="s.set(t); off.set(false)">{{ T[t] }}</button> }</div>
    <svg viewBox="0 0 640 330" role="img" [attr.aria-label]="T[s()] + ': A envía a D'">
      @if (s() === 'bus') { <line class="hot" x1="30" y1="160" x2="610" y2="160" /><rect class="tm" x="20" y="148" width="12" height="24" /><rect class="tm" x="608" y="148" width="12" height="24" />@for (p of g().pc; track $index; let i = $index) { <line [class.hot]="!down(i)" [attr.x1]="p[0]" y1="160" [attr.x2]="p[0]" [attr.y2]="p[1]" /> } }
      @for (l of lines(); track $index) { <line [class.hot]="l.hot" [class.no]="l.no" [attr.x1]="l.a[0]" [attr.y1]="l.a[1]" [attr.x2]="l.b[0]" [attr.y2]="l.b[1]" /> }
      @for (w of g().sw; track $index) { <g [attr.transform]="'translate(' + w[0] + ' ' + w[1] + ')'"><rect class="sw" x="-32" y="-24" width="64" height="48" rx="10" /><path class="wi" transform="translate(-18 -18) scale(.9)" [attr.d]="I.switch" /></g> }
      @for (p of g().pc; track $index; let i = $index) { <g [attr.transform]="'translate(' + p[0] + ' ' + p[1] + ')'"><rect [class.see]="sees(i)" [class.src]="i === 0" [class.dst]="i === 3 && ok()" [class.dn]="down(i)" x="-30" y="-27" width="60" height="54" rx="12" /><text y="6" text-anchor="middle" [class.w]="i === 0 || (i === 3 && ok())">{{ L[i] }}</text></g> }</svg>
    <label class="check"><input type="checkbox" [checked]="off()" (change)="off.set(!off())">Apagar el equipo B</label>
    <p class="say" aria-live="polite"><strong [class]="ok() ? 'ok' : 'bad'">{{ ok() ? 'D recibe la trama.' : 'La trama no llega.' }}</strong> {{ msg() }}</p></div>`,
  styles: `.say .ok{color:var(--ok)}.say .bad{color:var(--bad)}svg{display:block;width:100%;height:auto;margin:1rem 0 .4rem}line{stroke:var(--line);stroke-width:4}.hot{stroke:var(--p2);stroke-width:6}.no{stroke:var(--bad);stroke-dasharray:7 7}rect{fill:var(--bg);stroke:var(--ink-2);stroke-width:1.5}.see{stroke:var(--p2);stroke-width:4}.src{fill:var(--p2);stroke:none}.dst{fill:var(--ok);stroke:none}.dn{opacity:.4;stroke-dasharray:4 4}.sw{fill:var(--acc);stroke:none}.wi{fill:none;stroke:var(--bg);stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}.tm{fill:var(--ink)}svg text{font-size:20px;font-weight:650}svg .w{fill:var(--bg)}@media(max-width:680px){svg text{font-size:28px}}`,
})
export class LanShapeLab {
  protected readonly T = T;
  protected readonly L = L;
  protected readonly I = ICONS;
  protected readonly ts = Object.keys(T) as Shape[];
  protected readonly s = signal<Shape>('estrella');
  protected readonly off = signal(false);
  protected readonly g = computed(() => POS[this.s()]);
  protected readonly ok = computed(() => !(this.s() === 'anillo' && this.off()));
  protected down(i: number) { return i === 1 && this.off(); }
  protected sees(i: number) { return !this.down(i) && (this.s() === 'bus' || (this.s() === 'anillo' ? i <= 3 && (!this.off() || i === 0) : i === 3)); }
  protected readonly lines = computed(() => {
    const g = this.g(), at = (k: number | string) => (typeof k === 'number' ? g.pc[k] : g.sw[+k[1]]), star = this.s() !== 'anillo';
    return g.ln.map(([a, b]) => { const mid = typeof a === 'string'; return { a: at(a), b: at(b), hot: star ? mid || a === 0 || a === 3 : (a as number) < (this.off() ? 1 : 3), no: !star && this.off() && a === 0 }; });
  });
  protected readonly msg = computed(() => ({
    estrella: ['El switch envía la trama solo hacia D. Los demás ni se enteran.', 'B está apagado y nadie más lo nota: cada uno tiene su propio cable.'],
    extendida: ['Tres switches unidos se comportan como uno más grande. La trama usa solo los cables del camino.', 'Un equipo apagado no afecta al resto. En cambio, el cable entre dos switches sí es importante: de él dependen todos los de un lado.'],
    bus: ['La señal recorre todo el cable y la oyen los seis. Cada placa mira la dirección y solo D se la queda.', 'Un equipo apagado no interrumpe el bus. Lo que lo interrumpe es un corte en el cable compartido.'],
    anillo: ['La trama pasa de vecino en vecino: B y C la repiten hasta que llega a D.', 'En un anillo simple, cada equipo es un eslabón. Las redes reales agregaban un mecanismo que lo salteaba, o un segundo anillo.'],
  })[this.s()][+this.off()]);
}
