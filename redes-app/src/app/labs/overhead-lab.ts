import { Component, computed, signal } from '@angular/core';

/** Bytes que ocupa en el cable una trama Ethernet con `data` bytes útiles. */
export function onWire(data: number, l4: 20 | 8) {
  const ip = data + l4 + 20, pad = Math.max(0, 46 - ip);
  return { l4, ip: 20, pad, eth: 18, pre: 8, gap: 12, total: ip + pad + 38 };
}
const nf = (n: number, d = 0) => n.toLocaleString('es', { maximumFractionDigits: d, minimumFractionDigits: d, useGrouping: false }).replace(',', '.');
/** Adónde va la capacidad de un enlace: cuenta byte por byte. */
@Component({
  selector: 'lab-overhead',
  template: `<div class="lab">
    <div class="bar" role="img" [attr.aria-label]="'Datos útiles: ' + pc() + ' por ciento'">@for (p of parts(); track p.n) { @if (p.v) { <i [style.flex-grow]="p.v" [style.background]="p.c"></i> } }</div>
    <ul>@for (p of parts(); track p.n) { <li [class.z]="!p.v"><i [style.background]="p.c"></i>{{ p.n }} <b class="num">{{ p.v }}</b></li> }</ul>
    <div class="two"><label class="field"><span>Datos útiles en cada trama <output>{{ size() }} bytes</output></span><input type="range" min="1" [max]="max()" [value]="size()" (input)="want.set(+$any($event.target).value)"></label>
      <div class="field"><span>Transporte y enlace</span><div class="row">@for (x of [true, false]; track x) { <button class="btn" type="button" [attr.aria-pressed]="tcp() === x" (click)="tcp.set(x)">{{ x ? 'TCP' : 'UDP' }}</button> }<select aria-label="Velocidad del enlace" (change)="rate.set(+$any($event.target).value)"><option value="100">100 Mbps</option><option value="1000" selected>1 Gbps</option><option value="10000">10 Gbps</option></select></div></div></div>
    <dl><div><dt>Bytes en el cable</dt><dd class="num">{{ w().total }}</dd></div><div><dt>Datos útiles</dt><dd class="num">{{ pc() }} %</dd></div><div><dt>Máximo real</dt><dd class="num">{{ good() }} Mbps</dd></div><div><dt>Tramas por segundo</dt><dd class="num">{{ fps() }}</dd></div></dl>
    <p class="say" aria-live="polite">{{ msg() }}</p></div>`,
  styles: `.bar{display:flex;height:58px;gap:2px;border-radius:8px;overflow:hidden}.bar i{flex-basis:3px;transition:flex-grow .25s}ul{list-style:none;padding:0!important;display:flex;flex-wrap:wrap;gap:.2rem 1.4rem;margin:.8rem 0 1rem!important;font-size:.95rem}li{padding:0!important;margin:0!important}li i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:.4rem}li.z{opacity:.5}select{width:auto}
    dl{display:flex;flex-wrap:wrap;gap:.6rem 2.4rem;margin:1.1rem 0 0!important}dt{margin:0!important;font-weight:400!important;font-size:.93rem;color:var(--ink-2)}dd{margin:0!important;font-size:1.15rem}`,
})
export class OverheadLab {
  protected readonly want = signal(1460);
  protected readonly tcp = signal(true);
  protected readonly rate = signal(1000);
  protected readonly max = computed(() => (this.tcp() ? 1460 : 1472));
  protected readonly size = computed(() => Math.min(this.want(), this.max()));
  protected readonly w = computed(() => onWire(this.size(), this.tcp() ? 20 : 8));
  private readonly eff = computed(() => this.size() / this.w().total);
  protected readonly pc = computed(() => nf(this.eff() * 100, 1));
  protected readonly good = computed(() => nf(this.eff() * this.rate(), 1));
  protected readonly fps = computed(() => nf((this.rate() * 1e6) / (this.w().total * 8)));
  protected readonly parts = computed(() => { const w = this.w(); return [{ n: 'Datos útiles', v: this.size(), c: 'var(--acc)' }, { n: this.tcp() ? 'TCP' : 'UDP', v: w.l4, c: 'var(--p3)' }, { n: 'IP', v: w.ip, c: 'var(--p2)' }, { n: 'Relleno', v: w.pad, c: 'var(--line)' }, { n: 'Ethernet', v: w.eth, c: 'var(--p4)' }, { n: 'Preámbulo', v: w.pre, c: 'var(--ink-2)' }, { n: 'Separación', v: w.gap, c: 'color-mix(in oklab,var(--ink-2) 45%,var(--bg))' }]; });
  protected readonly msg = computed(() => {
    const e = this.eff();
    return e > .9 ? 'Con tramas llenas se aprovecha casi todo el enlace. Aún faltan los acuses de recibo y los reenvíos, así que una descarga real queda un poco por debajo.' : this.w().pad ? 'La trama es tan chica que Ethernet la rellena hasta su mínimo. Es el caso de cada tecla en una sesión remota: casi todo lo que viaja es envoltorio.' : e > .6 ? 'Los encabezados pesan lo mismo que antes, pero hay menos datos para repartir ese costo.' : 'Más de un tercio del enlace se va en envoltorio. Así viaja la voz: paquetes chicos y frecuentes, para que nadie espere.';
  });
}
