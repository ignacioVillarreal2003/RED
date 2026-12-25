import { Component, computed, signal } from '@angular/core';

const N = 20, R = 14, W = [6, 7, 8, 9, 10, 11];
/** Saltos de frecuencia de Bluetooth alrededor de una red Wi-Fi. */
@Component({
  selector: 'lab-hop',
  template: `<div class="lab"><div class="g" role="img" [attr.aria-label]="bad() + ' choques en ' + R + ' saltos'">@for (c of cells(); track $index) { <i [class.w]="c.w" [class.b]="c.b" [class.x]="c.b && c.w"></i> }</div>
    <p class="k"><span>Canales, de 2.402 a 2.480 GHz (agrupados)</span><span>El tiempo avanza hacia abajo</span></p>
    <div class="row"><label class="check"><input type="checkbox" [checked]="wifi()" (change)="wifi.set(!wifi())">Hay una red Wi-Fi cerca</label><label class="check"><input type="checkbox" [checked]="ad()" (change)="ad.set(!ad())">Evitar los canales ocupados</label></div>
    <p class="say" aria-live="polite"><strong>{{ bad() }} de {{ R }} saltos chocan.</strong> {{ !wifi() ? 'La banda está libre, así que cualquier canal sirve.' : ad() ? 'Los dos equipos quitaron de su lista los canales que usa el Wi-Fi. Ninguna de las dos redes molesta a la otra.' : 'Los fragmentos que caen sobre el Wi-Fi se pierden y se repiten en otro canal. Un equipo que se quedara siempre en ese canal no podría hablar.' }}</p></div>`,
  styles: `.g{display:grid;grid-template-columns:repeat(20,1fr);gap:2px}i{height:15px;background:var(--bg);border-radius:2px}.w{background:color-mix(in oklab,var(--ink-2) 40%,var(--bg))}.b{background:var(--acc)}.x{background:var(--bad)}.k{display:flex;flex-wrap:wrap;justify-content:space-between;gap:0 1rem;font-size:.9rem;color:var(--ink-2);margin:.5rem 0!important}`,
})
export class HopLab {
  protected readonly R = R;
  protected readonly wifi = signal(true);
  protected readonly ad = signal(false);
  private readonly hops = computed(() => { const free = Array.from({ length: N }, (_, i) => i).filter(i => !(this.ad() && this.wifi() && W.includes(i))); return Array.from({ length: R }, (_, t) => free[(t * 7 + ((t * t) % 5) * 3 + 2) % free.length]); });
  protected readonly cells = computed(() => Array.from({ length: N * R }, (_, k) => ({ w: this.wifi() && W.includes(k % N), b: this.hops()[Math.floor(k / N)] === k % N })));
  protected readonly bad = computed(() => this.cells().filter(c => c.b && c.w).length);
}
