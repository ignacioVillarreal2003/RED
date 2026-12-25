import { Component, computed, signal } from '@angular/core';

const EX = [[192, 168, 5, 11], [192, 168, 18, 57], [10, 5, 105, 50]];
/** La máscara bit por bit: qué es red, qué es host y cuántos equipos caben. */
@Component({
  selector: 'lab-mask',
  template: `<div class="lab"><div class="row" role="group" aria-label="Dirección">@for (e of EX; track $index) { <button class="btn num" type="button" [attr.aria-pressed]="ip() === e" (click)="ip.set(e)">{{ e.join('.') }}</button> }</div>
    <label class="field"><span>Bits de red <output>/{{ n() }}</output></span><input type="range" min="8" max="30" [value]="n()" (input)="n.set(+$any($event.target).value)"></label>
    <div class="g">@for (r of rows(); track r.n) { <p>{{ r.n }}<b class="num">{{ r.v.join('.') }}</b></p><div class="b num" aria-hidden="true">@for (o of r.b; track $index; let i = $index) { <span>@for (c of o; track $index; let j = $index) { <i [class.net]="i * 8 + j < n()">{{ c }}</i> }</span> }</div> }</div>
    <p class="k"><span class="kn">Red</span><span class="kh">Host</span></p>
    <dl><div><dt>Red</dt><dd class="num">{{ net().join('.') }}</dd></div><div><dt>Equipos que caben</dt><dd class="num">{{ fit() }}</dd></div><div><dt>Difusión</dt><dd class="num">{{ cast().join('.') }}</dd></div></dl>
    <p class="say" aria-live="polite">{{ msg() }}</p></div>`,
  styles: `.field{margin:1rem 0}.g{display:grid;gap:.25rem}.g p{display:flex;justify-content:space-between;gap:1rem;color:var(--ink-2);font-size:.95rem;margin-top:.5rem!important;max-width:none}.g b{color:var(--ink);font-size:1.05rem}.b{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.b span{display:grid;grid-template-columns:repeat(8,1fr);border-radius:6px;overflow:hidden}.b i{font-style:normal;text-align:center;padding:.25rem 0;background:color-mix(in oklab,var(--p2) 26%,var(--bg));transition:background .15s;font-size:.98rem}.b .net{background:color-mix(in oklab,var(--p1) 32%,var(--bg))}.k{display:flex;gap:1.2rem;margin:.8rem 0!important;font-size:.95rem}.k span::before{content:'';display:inline-block;width:13px;height:13px;border-radius:3px;margin-right:.45rem;background:var(--p1)}.k .kh::before{background:var(--p2)}dl{display:flex;flex-wrap:wrap;gap:.5rem 2.2rem;margin:0 0 .4rem!important}dt{margin:0!important;font-weight:400!important;font-size:.93rem;color:var(--ink-2)}dd{margin:0!important;font-size:1.15rem}@media(max-width:680px){.b{grid-template-columns:1fr 1fr;gap:4px 8px}}`,
})
export class MaskLab {
  protected readonly EX = EX;
  protected readonly ip = signal(EX[0]);
  protected readonly n = signal(24);
  private readonly mask = computed(() => [0, 1, 2, 3].map(i => 256 - 2 ** (8 - Math.min(8, Math.max(0, this.n() - i * 8)))));
  protected readonly net = computed(() => this.ip().map((o, i) => o & this.mask()[i]));
  protected readonly cast = computed(() => this.net().map((o, i) => o | (255 - this.mask()[i])));
  protected readonly fit = computed(() => String(2 ** (32 - this.n()) - 2).replace(/\B(?=(\d{3})+$)/g, ' '));
  protected readonly rows = computed(() => [['Dirección', this.ip()], ['Máscara', this.mask()], ['Red', this.net()]].map(([n, v]) => ({ n: n as string, v: v as number[], b: (v as number[]).map(o => [...o.toString(2).padStart(8, '0')]) })));
  protected readonly msg = computed(() => {
    const n = this.n(), k = n / 8;
    if (Number.isInteger(k)) return `Con /${n}, el corte cae justo en un punto: ${k === 1 ? 'el primer octeto es' : `los primeros ${k} octetos son`} la red y el resto es el host.`;
    return `Con /${n}, el corte cae dentro del octeto ${Math.ceil(k)}. Algunos de sus bits son de red y otros de host, así que en decimal ya no se ve a simple vista.`;
  });
}
