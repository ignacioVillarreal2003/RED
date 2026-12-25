import { Component, computed, signal } from '@angular/core';
import { ICONS } from '../ui/icons';

/** Rutas estáticas y dinámicas ante un corte y ante la congestión. */
@Component({
  selector: 'lab-dyn',
  template: `<div class="lab"><div class="row" role="group" aria-label="Tipo de rutas"><button class="btn" type="button" [attr.aria-pressed]="!dy()" (click)="set(false)">Rutas estáticas</button><button class="btn" type="button" [attr.aria-pressed]="dy()" (click)="set(true)">Rutas dinámicas</button></div>
    <p class="q">El enlace directo entre R1 y R3</p><div class="row" role="group" aria-label="Estado del enlace directo">@for (x of L; track x; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="k() === i" (click)="k.set(i); fix.set(false)">{{ x }}</button> }</div>
    <svg viewBox="0 0 340 205" role="img" [attr.aria-label]="msg()[1]"><line x1="55" y1="150" x2="285" y2="150" [class.hot]="way() === 1" [class.cut]="k() === 2" [class.jam]="k() === 1" /><line x1="55" y1="150" x2="170" y2="42" [class.hot]="way() === 2" /><line x1="170" y1="42" x2="285" y2="150" [class.hot]="way() === 2" />
      <text class="s" x="170" y="172" text-anchor="middle">{{ ['directo', 'congestionado', 'cortado'][k()] }}</text>
      @for (n of N; track n.t) { <g [attr.transform]="'translate(' + n.x + ' ' + n.y + ')'"><circle r="26" /><path transform="translate(-20 -20)" [attr.d]="d" /><text y="43" text-anchor="middle">{{ n.t }}</text></g> }</svg>
    <p class="say" aria-live="polite"><strong [class]="msg()[0] ? 'ok' : 'bad'">{{ msg()[1] }}</strong> {{ msg()[2] }}</p>
    @if (!dy() && k() === 2 && !fix()) { <div class="row"><button class="btn pri" type="button" (click)="fix.set(true)">El administrador cambia las rutas</button></div> }</div>`,
  styles: `.q{margin:1rem 0 .5rem!important;font-weight:600}svg{display:block;width:100%;max-width:470px;margin:1rem auto}line{stroke:var(--ink-2);stroke-width:2.4}line.jam{stroke-width:9;stroke-dasharray:10 4;stroke-opacity:.6}line.hot{stroke:var(--acc);stroke-width:5}line.jam.hot{stroke-width:9;stroke-opacity:1}line.cut{stroke:var(--bad);stroke-dasharray:3 9;stroke-width:2.4}circle{fill:var(--bg);stroke:var(--line);stroke-width:1.5}path{fill:none;stroke:var(--ink);stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}text{font-size:14px;font-weight:600;paint-order:stroke;stroke:var(--soft);stroke-width:4px}.s{font-size:12.5px;font-weight:500;fill:var(--ink-2)}.say .ok{color:var(--ok)}.say .bad{color:var(--bad)}.say+.row{margin-top:1rem}`,
})
export class DynLab {
  protected readonly d = ICONS.router;
  protected readonly L = ['Funciona', 'Está congestionado', 'Se corta'];
  protected readonly N = [{ t: 'R1', x: 55, y: 150 }, { t: 'R2', x: 170, y: 42 }, { t: 'R3', x: 285, y: 150 }];
  protected readonly dy = signal(false);
  protected readonly k = signal(0);
  protected readonly fix = signal(false);
  protected set(v: boolean) { this.dy.set(v); this.fix.set(false); }
  protected readonly way = computed(() => (this.k() < 2 ? 1 : this.dy() || this.fix() ? 2 : 0));
  protected readonly msg = computed<[boolean, string, string]>(() => {
    if (this.k() === 0) return [true, 'De R1 a R3, directo.', this.dy() ? 'Los routers se contaron qué redes conocen y eligieron el mejor camino.' : 'Un administrador escribió esta ruta en cada router.'];
    if (this.k() === 1) return [false, 'Siguen usando el mismo enlace.', this.dy() ? 'El enlace funciona y su métrica no cambió, así que para el protocolo sigue siendo el mejor. No es un GPS que mide el tránsito.' : 'Las rutas escritas a mano no dependen del tráfico.'];
    if (this.dy()) return [true, 'Se desvían por R2.', 'Los routers se avisan del corte y recalculan. Suele llevar segundos o menos, y nadie tuvo que intervenir.'];
    return this.fix() ? [true, 'Ahora van por R2.', 'Funcionó, pero alguien tuvo que darse cuenta, conectarse a los routers y cambiar las rutas. Cuando el enlace se repare, habrá que volver a hacerlo.'] : [false, 'No llegan.', 'Existe otro camino por R2, pero nadie lo configuró. En esta red, las rutas estáticas no lo buscan por su cuenta.'];
  });
}
