import { Component, computed, signal } from '@angular/core';

/** La ventana crece y se achica: cada barra es una ida y vuelta. */
@Component({
  selector: 'lab-window',
  template: `<div class="lab"><div class="row" role="group" aria-label="Calidad de la conexión"><button class="btn" type="button" [attr.aria-pressed]="!bad()" (click)="bad.set(false)">Conexión confiable</button><button class="btn" type="button" [attr.aria-pressed]="bad()" (click)="bad.set(true)">Conexión con pérdidas</button></div>
    <label class="field"><span>Segmentos para enviar <output>{{ n() }}</output></span><input type="range" min="50" max="200" step="10" [value]="n()" (input)="n.set(+$any($event.target).value)"></label>
    <div class="g" role="img" [attr.aria-label]="'Ventana en cada vuelta: ' + r().map(x => x.w).join(', ')">@for (x of r(); track $index) { <i [class.x]="x.x" [style.height.%]="x.w / 32 * 100"></i> }</div>
    <p class="k"><span>Altura: segmentos enviados sin esperar</span><span>El tiempo avanza a la derecha</span></p>
    <dl><div><dt>Esperas por un acuse</dt><dd class="num">{{ r().length }}</dd></div><div><dt>Ventana máxima</dt><dd class="num">{{ max() }}</dd></div><div><dt>Retransmitidos</dt><dd class="num">{{ x() }}</dd></div></dl>
    <p class="say" aria-live="polite"><strong>{{ bad() ? 'Avanza con cautela.' : 'Toma confianza.' }}</strong> {{ bad() ? 'Cada vez que detecta una pérdida, reduce la ventana a la mitad y vuelve a crecer de a poco. El dibujo parece una sierra.' : 'Empieza con un segmento. Como los acuses llegan, duplica la cantidad hasta el máximo que acepta el destino. Así espera pocas veces.' }}</p></div>`,
  styles: `.field{margin-top:1rem}.g{display:flex;align-items:flex-end;gap:3px;height:170px;margin-top:1rem;border-bottom:2px solid var(--line)}i{flex:1 1 0;max-width:34px;min-width:2px;background:var(--acc);border-radius:3px 3px 0 0;transition:height .3s}.x{background:var(--bad)}.k{display:flex;flex-wrap:wrap;justify-content:space-between;gap:0 1rem;font-size:.88rem;color:var(--ink-2);margin:.4rem 0 .8rem!important}dl{display:flex;flex-wrap:wrap;gap:.4rem 2.2rem;margin:0 0 1rem!important}dt{margin:0!important;font-weight:400!important;font-size:.93rem;color:var(--ink-2)}dd{margin:0!important;font-size:1.25rem}`,
})
export class WindowLab {
  protected readonly bad = signal(false);
  protected readonly n = signal(120);
  protected readonly r = computed(() => {
    const out: { w: number; x: boolean }[] = [];
    let left = this.n(), w = 1, slow = true;
    while (left > 0) {
      const s = Math.min(w, left), x = this.bad() && s >= 10;
      out.push({ w: s, x }); left -= x ? s - 1 : s;
      if (x) { w = Math.floor(w / 2); slow = false; } else w = slow ? Math.min(32, w * 2) : w + 1;
    }
    return out;
  });
  protected readonly max = computed(() => Math.max(...this.r().map(x => x.w)));
  protected readonly x = computed(() => this.r().filter(x => x.x).length);
}
