import { Component, computed, signal } from '@angular/core';

export interface Need { n: number; cams: number; far: boolean; adm: boolean }
/** Equipos de ejemplo. `w`: potencia total para PoE, en vatios. */
export const EQ = [
  { n: 'El router de la casa', p: 4, w: 0, sfp: false, adm: false },
  { n: 'Switch sencillo de 8 puertos', p: 8, w: 0, sfp: false, adm: false },
  { n: 'Switch administrable de 24 puertos', p: 24, w: 0, sfp: true, adm: true },
  { n: 'El mismo, con PoE de 370 W', p: 24, w: 370, sfp: true, adm: true },
  { n: 'Switch de 48 puertos, con PoE de 740 W', p: 48, w: 740, sfp: true, adm: true },
  { n: 'Chasis modular', p: 384, w: 6000, sfp: true, adm: true },
];
export const CAM_W = 13;
/** Lo que le falta a cada equipo. Una lista vacía significa que cumple. */
export function lacks(k: number, x: Need): string[] {
  const e = EQ[k], o: string[] = [], tot = x.n + x.cams;
  if (tot > e.p) o.push(`faltan ${tot - e.p} puertos`);
  if (x.cams && !e.w) o.push('no alimenta las cámaras'); else if (x.cams * CAM_W > e.w) o.push(`las cámaras piden ${x.cams * CAM_W} W`);
  if (x.far && !e.sfp) o.push('no admite fibra');
  if (x.adm && !e.adm) o.push('no se puede configurar');
  return o;
}
/** Elegir un switch según lo que hace falta. */
@Component({
  selector: 'lab-switch-pick',
  template: `<div class="lab"><div class="two"><label class="field"><span>Equipos con cable <output>{{ n() }}</output></span><input type="range" min="2" max="60" [value]="n()" (input)="n.set(+$any($event.target).value)"></label>
      <label class="field"><span>Cámaras sin enchufe <output>{{ cams() }}</output></span><input type="range" min="0" max="40" [value]="cams()" (input)="cams.set(+$any($event.target).value)"></label></div>
    <div class="row c"><label class="check"><input type="checkbox" [checked]="far()" (change)="far.set(!far())">Otro edificio, a 300 m</label><label class="check"><input type="checkbox" [checked]="adm()" (change)="adm.set(!adm())">Hay que separar áreas con VLAN</label></div>
    <ul>@for (r of rows(); track r.n) { <li [class.on]="r.best"><b>{{ r.n }}</b><span [class]="r.l.length ? 'bad' : 'ok'">{{ r.l.length ? r.l.join('; ') : 'Alcanza' }}</span></li> }</ul>
    <p class="say" aria-live="polite">{{ msg() }}</p></div>`,
  styles: `.c{margin:.8rem 0}ul{list-style:none;padding:0!important;margin:0!important;display:grid;gap:.4rem}li{margin:0!important;padding:.55rem .85rem!important;display:grid;grid-template-columns:1fr 1fr;gap:.2rem 1rem;border:2px solid var(--line);border-radius:10px;background:var(--bg)}li b{font-weight:600}li.on{border-color:var(--acc)}.ok{color:var(--ok);font-weight:600}.bad{color:var(--ink-2)}.say{min-height:6rem}@media(max-width:680px){li{grid-template-columns:1fr}}`,
})
export class SwitchPickLab {
  protected readonly n = signal(6); protected readonly cams = signal(0); protected readonly far = signal(false); protected readonly adm = signal(false);
  private readonly need = computed<Need>(() => ({ n: this.n(), cams: this.cams(), far: this.far(), adm: this.adm() }));
  private readonly best = computed(() => EQ.findIndex((_, k) => !lacks(k, this.need()).length));
  protected readonly rows = computed(() => EQ.map((e, k) => ({ n: e.n, l: lacks(k, this.need()), best: k === this.best() })));
  protected readonly msg = computed(() => {
    const k = this.best(), e = EQ[k], u = this.n() + this.cams(), free = e.p - u;
    if (k === 0) return 'El equipo de la casa todavía alcanza. Comprar un switch no mejoraría nada.';
    if (k === 5) return `${u} conexiones superan a un switch de 48. Un chasis cumple, y casi siempre conviene más unir dos switches fijos: cuestan menos y una falla no deja a todos sin red.`;
    return `El más sencillo que cumple tiene ${e.p} puertos y le quedan ${free} libres. ${free < e.p * .2 ? 'Es poco margen: con unas pocas personas más habrá que comprar otro.' : 'Hay margen para crecer.'}`;
  });
}
