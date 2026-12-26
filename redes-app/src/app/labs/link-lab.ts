import { Component, computed, signal } from '@angular/core';

type Dev = 'PC' | 'Router' | 'Switch' | 'Hub';
type Cab = 'directo' | 'cruzado' | 'consola';
const D: Dev[] = ['PC', 'Router', 'Switch', 'Hub'];
/** Un puerto MDI (PC, router) envía por 1 y 2. Un MDI-X (switch, hub) envía por 3 y 6. */
export const mdi = (d: Dev) => d === 'PC' || d === 'Router';
export const map = (p: number, c: Cab) => (c === 'directo' ? p : c === 'consola' ? 9 - p : ({ 1: 3, 2: 6, 3: 1, 6: 2 } as Record<number, number>)[p] ?? p);
export function linked(a: Dev, b: Dev, c: Cab, auto: boolean) { return c !== 'consola' && (auto || (mdi(a) !== mdi(b)) === (c === 'directo')); }
/** Qué hilo de envío llega a qué contacto, según el cable y los equipos. */
@Component({
  selector: 'lab-link',
  template: `<div class="lab"><div class="ct"><label class="field"><span>Un extremo</span><select (change)="a.set($any($event.target).value)">@for (d of D; track d) { <option [selected]="d === a()">{{ d }}</option> }</select></label>
      <label class="field"><span>Cable</span><select (change)="c.set($any($event.target).value)">@for (x of cabs; track x) { <option [value]="x" [selected]="x === c()">{{ x === 'consola' ? 'De consola' : x === 'directo' ? 'Directo' : 'Cruzado' }}</option> }</select></label>
      <label class="field"><span>Otro extremo</span><select (change)="b.set($any($event.target).value)">@for (d of D; track d) { <option [selected]="d === b()">{{ d }}</option> }</select></label></div>
    <label class="check"><input type="checkbox" [checked]="auto()" (change)="auto.set(!auto())">Alguno de los puertos tiene Auto-MDIX</label>
    <svg viewBox="0 -8 640 312" role="img" [attr.aria-label]="ok() ? 'Hay enlace' : 'No hay enlace'">
      <text class="t" x="80" y="20" text-anchor="middle">{{ a() }}</text><text class="t" x="560" y="20" text-anchor="middle">{{ b() }}</text>
      @for (l of lines(); track l.p) { <line [class.go]="l.tx" [class.no]="l.tx && !ok()" x1="154" [attr.y1]="l.y1" x2="486" [attr.y2]="l.y2" /> }
      @for (p of pins(); track p.k) { <g><rect [class.tx]="p.tx" [class.rx]="p.rx" [attr.x]="p.x" [attr.y]="p.y - 15" width="150" height="30" rx="6" /><text [class.w]="p.tx || p.rx" [attr.x]="p.x + 75" [attr.y]="p.y + 6" text-anchor="middle">{{ p.n }}{{ p.tx ? ' envía' : p.rx ? ' recibe' : '' }}</text></g> }</svg>
    <p class="say" aria-live="polite"><strong [class]="ok() ? 'ok' : 'bad'">{{ ok() ? 'Hay enlace.' : 'No hay enlace.' }}</strong> {{ msg() }}</p></div>`,
  styles: `.say .bad{color:var(--bad)}.say .ok{color:var(--ok)}.ct{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.8rem}.check{margin:.6rem 0}svg{display:block;width:100%;height:auto}rect{fill:var(--bg);stroke:var(--line);stroke-width:1.5}.tx{fill:var(--p2);stroke:none}.rx{fill:var(--p1);stroke:none}line{stroke:var(--line);stroke-width:2.5}.go{stroke:var(--ok);stroke-width:4.5}.go.no{stroke:var(--bad);stroke-dasharray:9 6}svg text{font-size:14px}svg .t{font-size:16px;font-weight:650}svg .w{fill:var(--bg);font-weight:650}@media(max-width:680px){.ct{gap:.5rem}svg text{font-size:26px}svg .t{font-size:28px}}`,
})
export class LinkLab {
  protected readonly D = D;
  protected readonly cabs: Cab[] = ['directo', 'cruzado', 'consola'];
  protected readonly a = signal<Dev>('Switch');
  protected readonly b = signal<Dev>('Switch');
  protected readonly c = signal<Cab>('directo');
  protected readonly auto = signal(false);
  protected readonly ok = computed(() => linked(this.a(), this.b(), this.c(), this.auto()));
  /** Con Auto-MDIX, el puerto B intercambia sus pares si hace falta. */
  private readonly swap = computed(() => this.auto() && this.c() !== 'consola' && !linked(this.a(), this.b(), this.c(), false));
  private sends(side: 0 | 1, p: number) { const m = side ? mdi(this.b()) !== this.swap() : mdi(this.a()); return (m ? [1, 2] : [3, 6]).includes(p); }
  private y(p: number) { return 48 + (p - 1) * 34; }
  protected readonly lines = computed(() => [1, 2, 3, 4, 5, 6, 7, 8].map(p => { const q = map(p, this.c()); return { p, y1: this.y(p), y2: this.y(q), tx: this.sends(0, p) || this.sends(1, q) }; }));
  protected readonly pins = computed(() => ([0, 1] as const).flatMap(s => [1, 2, 3, 4, 5, 6, 7, 8].map(n => { const tx = this.sends(s, n); return { k: s * 10 + n, n, x: s ? 486 : 4, y: this.y(n), tx, rx: !tx && [1, 2, 3, 6].includes(n) }; })));
  protected readonly msg = computed(() => {
    const same = mdi(this.a()) === mdi(this.b());
    if (this.c() === 'consola') return 'El cable de consola invierte los ocho hilos. Une una computadora con el puerto de administración de un equipo, y no sirve para una red.';
    if (this.swap()) return 'El cable no era el adecuado, pero un puerto lo detectó e intercambió sus pares por dentro. Es lo que hacen los equipos actuales.';
    if (this.ok()) return same ? 'Los dos envían por los mismos contactos, y el cable cruza los pares. Lo que uno envía llega adonde el otro escucha.' : 'Uno envía justo por donde el otro recibe. El cable no tiene que cambiar nada.';
    return same ? 'Los dos envían por los mismos contactos y ninguno escucha. Nada se daña, pero tampoco hay comunicación.' : 'El cable cruzó pares que ya coincidían, y quedaron enfrentados.';
  });
}
