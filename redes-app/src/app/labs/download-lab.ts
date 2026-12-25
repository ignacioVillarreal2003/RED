import { Component, computed, signal } from '@angular/core';
import { speed } from './path-lab';

const R = [1, 5, 10, 25, 50, 100, 300, 1000];
/** Separa la espera inicial (latencia) del tiempo de transferencia. */
@Component({
  selector: 'lab-download',
  template: `<div class="lab">
    <div class="row" role="group" aria-label="Qué se descarga">@for (f of files; track f.n) { <button class="btn" type="button" [attr.aria-pressed]="file() === f" (click)="file.set(f)">{{ f.n }}, {{ f.s }}</button> }</div>
    <div class="two"><label class="field"><span>Rendimiento <output>{{ speed(R[r()]) }}</output></span><input type="range" min="0" [max]="R.length - 1" [value]="r()" (input)="r.set(+$any($event.target).value)"></label>
      <label class="field"><span>Latencia <output>{{ lat() }} ms</output></span><input type="range" min="5" max="700" step="5" [value]="lat()" (input)="lat.set(+$any($event.target).value)"></label></div>
    <div class="bar" role="img" [attr.aria-label]="'La latencia representa el ' + pct().toFixed(0) + ' por ciento del tiempo'"><i [style.width.%]="pct()"></i><b></b></div>
    <div class="row lg"><span><i></i>Espera por latencia: <span class="num">{{ fmt(lat() / 1000) }}</span></span><span><b></b>Transferencia: <span class="num">{{ fmt(tx()) }}</span></span></div>
    <p class="say" aria-live="polite">Tiempo total estimado: <strong>{{ fmt(tx() + lat() / 1000) }}</strong>. {{ msg() }}</p></div>`,
  styles: `.two{margin:1.2rem 0}.bar{display:flex;height:34px;border-radius:6px;overflow:hidden;margin-bottom:.7rem}.bar i{background:var(--ink);transition:width .25s}.bar b{flex:1;background:var(--acc)}.lg i,.lg b{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:.45rem;background:var(--ink)}.lg b{background:var(--acc)}`,
})
export class DownloadLab {
  protected readonly R = R;
  protected readonly speed = speed;
  protected readonly files = [{ n: 'Mensaje', s: '2 KB', b: 2e3 }, { n: 'Foto', s: '4 MB', b: 4e6 }, { n: 'Película', s: '4 GB', b: 4e9 }];
  protected readonly file = signal(this.files[0]);
  protected readonly r = signal(5);
  protected readonly lat = signal(40);
  protected readonly tx = computed(() => (this.file().b * 8) / (R[this.r()] * 1e6));
  protected readonly pct = computed(() => (this.lat() / 10) / (this.lat() / 1000 + this.tx()));
  protected readonly msg = computed(() => this.pct() > 70 ? 'Casi todo el tiempo es espera. Contratar más ancho de banda no se notaría; bajar la latencia, sí.' : this.pct() < 5 ? 'La latencia casi no influye. Aquí lo que ayuda es más rendimiento.' : 'Las dos partes pesan: mejorar cualquiera de ellas se notaría.');
  protected readonly fmt = (s: number) => s < .001 ? `${(s * 1e6).toFixed(0)} µs` : s < 1 ? `${(s * 1000).toFixed(s < .01 ? 2 : 0)} ms` : s < 60 ? `${s.toFixed(1)} s` : s < 3600 ? `${Math.floor(s / 60)} min ${Math.round(s % 60)} s` : `${Math.floor(s / 3600)} h ${Math.round((s % 3600) / 60)} min`;
}
