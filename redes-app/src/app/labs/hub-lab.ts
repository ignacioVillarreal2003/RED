import { Component, computed, signal } from '@angular/core';
import { ICONS } from '../ui/icons';

const X = [65, 195, 325, 455], MAC = ['AAAA', 'BBBB', 'CCCC', 'DDDD'];
/** Dos conversaciones a la vez en un hub y en un switch con la tabla completa. */
@Component({
  selector: 'lab-hub',
  template: `<div class="lab"><div class="row" role="group" aria-label="Equipo central"><button class="btn" type="button" [attr.aria-pressed]="!sw()" (click)="sw.set(false)">Hub</button><button class="btn" type="button" [attr.aria-pressed]="sw()" (click)="sw.set(true)">Switch</button></div>
    <svg viewBox="0 0 520 262" role="img" [attr.aria-label]="msg()"><rect class="dev" x="20" y="8" width="480" height="50" rx="9" /><text class="big" x="260" y="39" text-anchor="middle">{{ sw() ? 'Switch' : 'Hub' }}</text>
      @for (x of X; track x; let i = $index) { <line [class]="ln(i)" [attr.x1]="x" y1="58" [attr.x2]="x" y2="150" /><text class="pt" [attr.x]="x + 8" y="80">Fa0/{{ i + 1 }}</text>
        <g [attr.transform]="'translate(' + x + ' 178)'"><rect class="h" [class]="'h ' + st(i)[1]" x="-30" y="-28" width="60" height="56" rx="11" /><path transform="translate(-20 -20)" [attr.d]="pc" /><text class="big" y="48" text-anchor="middle">H{{ i + 1 }}</text><text y="68" text-anchor="middle">{{ st(i)[0] || MAC[i] }}</text></g> }</svg>
    <div class="row"><label class="check"><input type="checkbox" [checked]="a()" (change)="a.set(!a())">H1 envía a H4</label><label class="check"><input type="checkbox" [checked]="b()" (change)="b.set(!b())">H2 envía a H3</label></div>
    <p class="say" aria-live="polite">{{ msg() }}</p></div>`,
  styles: `svg{display:block;width:100%;height:auto;margin:1rem 0 .6rem}.dev,.h{fill:var(--bg);stroke:var(--ink-2);stroke-width:2}.h.ok{stroke:var(--ok);stroke-width:3.5}.h.bad{stroke:var(--bad);stroke-width:3.5}path{fill:none;stroke:var(--ink);stroke-width:1.9;stroke-linecap:round}line{stroke:var(--line);stroke-width:4}.one{stroke:var(--p1);stroke-width:7}.two_{stroke:var(--p2);stroke-width:7}.copy{stroke:var(--p1);stroke-width:7;stroke-dasharray:7 6}.copy2{stroke:var(--p2);stroke-width:7;stroke-dasharray:7 6}.hit{stroke:var(--bad);stroke-width:7}svg text{font-size:14px}svg .big{font-weight:650;font-size:16px}@media(max-width:680px){svg text{font-size:19px}svg .big{font-size:22px}svg .pt{font-size:17px}}`,
})
export class HubLab {
  protected readonly X = X;
  protected readonly MAC = MAC;
  protected readonly pc = ICONS.pc;
  protected readonly sw = signal(false);
  protected readonly a = signal(true);
  protected readonly b = signal(false);
  private readonly crash = computed(() => !this.sw() && this.a() && this.b());
  protected ln(i: number) {
    if (this.crash()) return 'hit';
    const inA = i === 0 || i === 3;
    if (this.sw()) return inA ? (this.a() ? 'one' : '') : this.b() ? 'two_' : '';
    if (this.a()) return inA ? 'one' : 'copy';
    return this.b() ? (inA ? 'copy2' : 'two_') : '';
  }
  protected st(i: number): [string, string] {
    if (this.crash()) return ['Choque', 'bad'];
    const from = [this.a() ? 0 : -1, this.b() ? 1 : -1], to = [this.a() ? 3 : -1, this.b() ? 2 : -1];
    if (to.includes(i)) return ['Recibe', 'ok'];
    if (from.includes(i)) return ['Envía', ''];
    return !this.sw() && (this.a() || this.b()) ? ['Ignora', ''] : ['', ''];
  }
  protected readonly msg = computed(() => {
    if (!this.a() && !this.b()) return 'Nadie está transmitiendo. Activa una conversación.';
    if (this.crash()) return 'El hub mezcla las dos señales en todos los cables. Es una colisión: no se entiende ninguna y los dos equipos tienen que esperar y repetir.';
    if (!this.sw()) return 'El hub no lee nada. Repite la señal por todos los puertos, y los equipos que no son el destino reciben una copia que no les sirve. Activa también la otra conversación.';
    return this.a() && this.b() ? 'El switch atiende las dos a la vez. Cada trama sale solo por el puerto de su destino, así que no se cruzan.' : 'El switch busca la MAC de destino en su tabla y usa un solo puerto. Los demás cables quedan libres.';
  });
}
