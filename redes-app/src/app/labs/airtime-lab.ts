import { Component, computed, signal } from '@angular/core';

const V = [6, 11, 24, 54, 150, 300, 600];
/** Reparto del tiempo de aire entre un equipo rápido y otro lento. */
@Component({
  selector: 'lab-airtime',
  template: `<div class="lab"><label class="field"><span>Velocidad del equipo antiguo <output>{{ V[i()] }} Mbps</output></span><input type="range" min="0" max="6" [value]="i()" (input)="i.set(+$any($event.target).value)"></label>
    <div class="b" role="img" [attr.aria-label]="'El equipo antiguo ocupa el ' + p() + ' por ciento del tiempo'"><i [style.width.%]="p()"></i><b></b></div>
    <p class="k"><span><i></i>Antiguo: {{ p() }} % del tiempo</span><span><b></b>Nuevo (600 Mbps): {{ 100 - p() }} %</span></p>
    <p class="say" aria-live="polite">Los dos envían la misma cantidad de datos, por turnos. Cada uno consigue unos <strong>{{ each() }} Mbps</strong>. {{ i() < 6 ? 'El nuevo podría ir a 600, pero pasa la mayor parte del tiempo esperando.' : 'Con equipos iguales, el tiempo se reparte por la mitad.' }}</p></div>`,
  styles: `.b{display:flex;height:46px;border-radius:8px;overflow:hidden;margin:1rem 0 .6rem}i{background:var(--bad);transition:width .25s}b{background:var(--acc);flex:1}.k{display:flex;flex-wrap:wrap;gap:.3rem 1.6rem}.k i,.k b{display:inline-block;width:14px;height:14px;border-radius:3px;margin-right:.5rem;vertical-align:-1px}`,
})
export class AirtimeLab {
  protected readonly V = V;
  protected readonly i = signal(1);
  protected readonly p = computed(() => Math.round((100 / V[this.i()] / (1 / V[this.i()] + 1 / 600)) ));
  protected readonly each = computed(() => { const r = 1 / (1 / V[this.i()] + 1 / 600); return r < 20 ? r.toFixed(1) : r.toFixed(0); });
}
