import { Component, computed, signal } from '@angular/core';

/** Los 16 dígitos de red de un sitio: los que da el proveedor y los que elige la organización. */
export function siteNet(len: number, sub: number): { fix: string; own: string; count: number } {
  const all = '20010db800500000', cut = len / 4, digits = 16 - cut;
  return { fix: all.slice(0, cut), own: digits ? sub.toString(16).padStart(digits, '0') : '', count: 2 ** (64 - len) };
}
const WHO: Record<number, string> = { 32: 'Lo habitual para un proveedor o una organización enorme.', 40: 'Una organización con muchas sedes.', 44: 'Una organización con varias sedes.', 48: 'El tamaño clásico para una organización.', 52: 'Una sede de tamaño medio.', 56: 'Lo habitual para una casa o un comercio.', 60: 'Una casa, con un proveedor austero.', 64: 'Una sola red. No queda nada para dividir.' };
const LENS = [32, 40, 44, 48, 52, 56, 60, 64];
/** Reparte los 128 bits entre proveedor, subred e interfaz. */
@Component({
  selector: 'lab-site-plan',
  template: `<div class="lab"><div class="two"><label class="field"><span>Prefijo que entrega el proveedor <output>/{{ len() }}</output></span><input type="range" min="0" [max]="LENS.length - 1" [value]="i()" [attr.aria-valuetext]="'/' + len()" (input)="setI(+$any($event.target).value)"></label>
      <label class="field"><span>Subred que quieres usar <output>{{ sub() }}</output></span><input type="range" min="0" [max]="top()" [value]="sub()" [disabled]="!top()" (input)="sub.set(+$any($event.target).value)"></label></div>
    <div class="ad num" role="img" [attr.aria-label]="'Red ' + text()">@for (g of groups(); track $index) { <span class="g">@for (d of g; track $index) { <i [class]="d.c">{{ d.t }}</i> }</span> }</div>
    <ul><li><i class="a"></i><b>Prefijo de enrutamiento global</b><span>{{ len() }} bits. Los da el proveedor.</span></li><li><i class="b"></i><b>ID de subred</b><span>{{ 64 - len() }} bits. Los repartes tú.</span></li><li><i class="c"></i><b>ID de interfaz</b><span>64 bits. Uno por cada interfaz.</span></li></ul>
    <p class="say" aria-live="polite"><strong class="num">{{ text() }}</strong><br>{{ count() }} {{ WHO[len()] }}</p></div>`,
  styles: `.ad{display:flex;flex-wrap:wrap;gap:.45rem .8rem;margin:1.3rem 0;font-size:1.25rem}.g{display:flex;gap:2px}i{font-style:normal}.g i{min-width:1.05em;text-align:center;border-radius:5px;padding:.2rem .1rem;color:var(--bg)}.a{background:var(--p1)}.b{background:var(--p2)}.c{background:var(--ink-2)}ul{list-style:none;padding:0!important;margin:0!important;display:grid;gap:.45rem}li{margin:0!important;display:grid;grid-template-columns:1rem 1fr;gap:0 .7rem;align-items:center}li i{width:1rem;height:1rem;border-radius:4px}li span{grid-column:2;color:var(--ink-2)}.say strong{overflow-wrap:anywhere}`,
})
export class SitePlanLab {
  protected readonly LENS = LENS; protected readonly WHO = WHO;
  protected readonly i = signal(3); protected readonly sub = signal(17);
  protected readonly len = computed(() => LENS[this.i()]);
  protected readonly top = computed(() => Math.min(65535, 2 ** (64 - this.len()) - 1));
  private readonly net = computed(() => siteNet(this.len(), this.sub()));
  protected readonly groups = computed(() => { const n = this.net(), a = [...n.fix].map(t => ({ t, c: 'a' })), all = [...a, ...[...n.own].map(t => ({ t, c: 'b' })), ...Array.from({ length: 16 }, () => ({ t: 'x', c: 'c' }))]; return Array.from({ length: 8 }, (_, k) => all.slice(k * 4, k * 4 + 4)); });
  protected readonly text = computed(() => { const h = (this.net().fix + this.net().own).match(/.{4}/g)!.map(x => x.replace(/^0{1,3}/, '')); while (h.length > 1 && h.at(-1) === '0') h.pop(); return h.join(':') + (h.length < 8 ? '::' : '') + '/64'; });
  protected readonly count = computed(() => { const n = this.net().count; return n === 1 ? 'Cabe 1 red /64.' : `Caben ${n > 1e9 ? '4294 millones de' : String(n).replace(/\B(?=(\d{3})+$)/g, n > 9999 ? ' ' : '')} redes /64.`; });
  protected setI(i: number) { this.i.set(i); this.sub.update(s => Math.min(s, this.top())); }
}
