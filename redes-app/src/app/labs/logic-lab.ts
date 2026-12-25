import { Component, computed, signal } from '@angular/core';

const H = [['18', '11'], ['18', '22'], ['18', '33'], ['5', '11'], ['5', '22'], ['5', '33']].map(([c, d]) => ({ c, d, ip: `192.168.${c}.${d}` }));
const X = [45, 131, 217, 303, 389, 475];
/** Un solo switch con dos redes lógicas, con y sin router. */
@Component({
  selector: 'lab-logic',
  template: `<div class="lab"><div class="two"><label class="field"><span>Envía</span><select [value]="a()" (change)="a.set(+$any($event.target).value)">@for (h of H; track h.ip; let i = $index) { <option [value]="i" [selected]="i === a()">{{ h.ip }}</option> }</select></label><label class="field"><span>Recibe</span><select [value]="b()" (change)="b.set(+$any($event.target).value)">@for (h of H; track h.ip; let i = $index) { <option [value]="i" [selected]="i === b()">{{ h.ip }}</option> }</select></label></div>
    <label class="check"><input type="checkbox" [checked]="r()" (change)="r.set(!r())">Conectar un router</label>
    <svg viewBox="0 0 520 270" role="img" [attr.aria-label]="msg()[1] + ' ' + msg()[2]">
      @if (r()) { <line x1="260" y1="46" x2="260" y2="104" [class]="st() === 2 ? 'on' : ''" /><rect class="dev" x="195" y="8" width="130" height="40" rx="9" /><text x="260" y="34" text-anchor="middle">Router</text> } @else { <rect class="dev no" x="195" y="8" width="130" height="40" rx="9" /><text x="260" y="34" text-anchor="middle">Sin router</text> }
      <rect class="dev" x="20" y="104" width="480" height="40" rx="9" /><text x="260" y="130" text-anchor="middle">Un switch, una sola red física</text>
      @for (h of H; track h.ip; let i = $index) { <line [attr.x1]="X[i]" y1="144" [attr.x2]="X[i]" y2="196" [class]="ln(i)" /><rect [class]="'h n' + h.c" [class.pick]="i === a() || i === b()" [attr.x]="X[i] - 36" y="196" width="72" height="52" rx="10" /><text [attr.x]="X[i]" y="228" text-anchor="middle" class="num">{{ h.c }}.{{ h.d }}</text> }</svg>
    <p class="k"><span class="k1">Red 192.168.18.0</span><span class="k2">Red 192.168.5.0</span></p>
    <p class="say" aria-live="polite"><strong [class]="msg()[0]">{{ msg()[1] }}</strong> {{ msg()[2] }}</p></div>`,
  styles: `.check{margin-top:.9rem}svg{display:block;width:100%;height:auto;margin:1rem 0 .5rem}.dev{fill:var(--bg);stroke:var(--ink-2);stroke-width:2}.no{stroke:var(--line);stroke-dasharray:6 5}.h{stroke-width:2}.n18{fill:color-mix(in oklab,var(--p1) 22%,var(--bg));stroke:var(--p1)}.n5{fill:color-mix(in oklab,var(--p2) 22%,var(--bg));stroke:var(--p2)}.pick{stroke-width:5}line{stroke:var(--line);stroke-width:4}.on{stroke:var(--ok);stroke-width:7}.off{stroke:var(--bad);stroke-width:7;stroke-dasharray:7 6}text{font-size:16px}.k{display:flex;flex-wrap:wrap;gap:.2rem 1.4rem;font-size:.95rem;margin:0 0 .4rem!important}.k span::before{content:'';display:inline-block;width:13px;height:13px;border-radius:3px;margin-right:.45rem;background:var(--p1)}.k .k2::before{background:var(--p2)}.say .ok{color:var(--ok)}.say .bad{color:var(--bad)}@media(max-width:680px){text{font-size:20px}}`,
})
export class LogicLab {
  protected readonly H = H;
  protected readonly X = X;
  protected readonly a = signal(0);
  protected readonly b = signal(3);
  protected readonly r = signal(false);
  /** 0: mismo equipo; 1: directo; 2: por el router; 3: no llega. */
  protected readonly st = computed(() => this.a() === this.b() ? 0 : H[this.a()].c === H[this.b()].c ? 1 : this.r() ? 2 : 3);
  protected ln(i: number) { const s = this.st(); return !s ? '' : i === this.a() ? (s === 3 ? 'off' : 'on') : i === this.b() && s < 3 ? 'on' : ''; }
  protected readonly msg = computed(() => [
    ['', 'Es el mismo equipo.', 'Elige dos diferentes.'],
    ['ok', 'Llega directo.', 'Tienen la misma parte de red, así que alcanza con el switch.'],
    ['ok', 'Llega a través del router.', 'El mensaje sube al router y vuelve a bajar por el mismo switch. El router necesita una dirección en cada red.'],
    ['bad', 'No llega.', 'Están en el mismo switch, pero sus partes de red son distintas. Cada equipo cree que el otro está lejos y no tiene un router a quien pedirle ayuda.'],
  ][this.st()]);
}
