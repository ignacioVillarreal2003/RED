import { Component, computed, signal } from '@angular/core';

/** Alcance típico de cada radio, en escala logarítmica. */
@Component({
  selector: 'lab-range',
  template: `<div class="lab"><label class="field"><span>Distancia entre los dispositivos <output>{{ fmt(d()) }}</output></span><input type="range" min="-2" max="4" step="0.05" [value]="p()" (input)="p.set(+$any($event.target).value)"></label>
    <div class="g">@for (t of T; track t.n) { <div [class.no]="d() > t.r"><b>{{ t.n }}</b><span class="tr"><i [style.width.%]="pos(t.r)"></i><u [style.left.%]="pos(d())"></u></span><span class="s">{{ d() <= t.r ? 'Llega' : 'Fuera de alcance' }}</span></div> }</div>
    <p class="say" aria-live="polite">{{ msg() }}</p></div>`,
  styles: `.g{display:grid;gap:.7rem;margin:1.2rem 0}.g>div{display:grid;grid-template-columns:7rem 1fr 9rem;gap:1rem;align-items:center}.tr{position:relative;height:22px;background:var(--bg);border-radius:5px}i{position:absolute;inset:0 auto 0 0;background:var(--acc);border-radius:5px;transition:opacity .2s}.no i{opacity:.25}u{position:absolute;top:-4px;bottom:-4px;width:3px;margin-left:-1px;background:var(--ink)}.no .s{color:var(--ink-2)}.s{font-weight:600}@media(max-width:680px){.g>div{grid-template-columns:1fr auto;gap:.2rem 1rem}.tr{grid-column:1/-1;grid-row:2}}`,
})
export class RangeLab {
  protected readonly T = [{ n: 'NFC', r: .04 }, { n: 'Bluetooth', r: 10 }, { n: 'Wi-Fi', r: 40 }, { n: 'Red celular', r: 5000 }];
  protected readonly p = signal(-1.5);
  protected readonly d = computed(() => 10 ** this.p());
  protected readonly pos = (m: number) => ((Math.log10(m) + 2) / 6) * 100;
  protected readonly fmt = (m: number) => m < 1 ? `${(m * 100).toFixed(0)} cm` : m < 1000 ? `${m.toFixed(m < 10 ? 1 : 0)} m` : `${(m / 1000).toFixed(1)} km`;
  protected readonly msg = computed(() => {
    const d = this.d();
    if (d <= .04) return 'A esta distancia funciona hasta NFC. Que alcance tan poco es una ventaja: para pagar hay que acercar el teléfono a propósito.';
    if (d <= 10) return 'Distancia de auriculares, relojes y teclados. Bluetooth cubre la habitación con muy poca energía.';
    if (d <= 40) return 'El auricular ya se habría desconectado. Wi-Fi todavía cubre una casa, aunque las paredes lo debilitan.';
    if (d <= 5000) return 'Aquí solo queda la red celular, que transmite con más potencia desde torres repartidas por la ciudad.';
    return 'Demasiado lejos para esta torre. El teléfono buscaría otra más cercana.';
  });
}
