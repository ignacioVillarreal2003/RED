import { Component, computed, signal } from '@angular/core';

/** Reparto de solicitudes entre servidores iguales. */
@Component({
  selector: 'lab-load',
  template: `<div class="lab"><div class="two"><label class="field"><span>Solicitudes por segundo <output>{{ q() }}</output></span><input type="range" min="50" max="1000" step="50" [value]="q()" (input)="q.set(+$any($event.target).value)"></label>
      <label class="field"><span>Servidores <output>{{ n() }}</output></span><input type="range" min="1" max="6" [value]="n()" (input)="n.set(+$any($event.target).value)"></label></div>
    <div class="s" role="img" [attr.aria-label]="n() + ' servidores al ' + p() + ' por ciento'">@for (i of list(); track i) { <div><i [class.h]="p() > 100" [style.height.%]="p() > 100 ? 100 : p()"></i><span class="num">{{ p() }} %</span></div> }</div>
    <p class="say" aria-live="polite"><strong>{{ p() > 100 ? 'Sobrecargados.' : p() > 80 ? 'Al límite.' : 'Todo en orden.' }}</strong> {{ msg() }}</p></div>`,
  styles: `.s{display:grid;grid-template-columns:repeat(6,1fr);gap:.6rem;margin-top:1.2rem;height:150px}.s div{position:relative;border:2px solid var(--ink-2);border-radius:8px;overflow:hidden;background:var(--bg);display:grid;place-items:center}.s i{position:absolute;inset:auto 0 0;background:color-mix(in oklab,var(--acc) 45%,var(--bg));transition:height .25s}.s .h{background:color-mix(in oklab,var(--bad) 45%,var(--bg))}.s span{position:relative;font-size:.95rem}`,
})
export class LoadLab {
  protected readonly q = signal(350);
  protected readonly n = signal(2);
  protected readonly list = computed(() => Array.from({ length: this.n() }, (_, i) => i));
  protected readonly p = computed(() => Math.round(this.q() / this.n() / 2));
  protected readonly msg = computed(() => {
    const need = Math.ceil(this.q() / 160), down = this.n() > 1 ? Math.round(this.q() / (this.n() - 1) / 2) : 0;
    if (this.p() > 100) return `Cada uno atiende hasta 200 solicitudes por segundo. Las demás esperan o fallan. Con ${need} trabajarían con holgura.`;
    if (this.n() === 1) return 'Un solo servidor alcanza, pero si se detiene no queda ninguno.';
    return `Si uno se detuviera, ${this.n() === 2 ? 'el otro subiría' : 'los demás subirían'} al ${down} %. ${down > 100 ? 'No alcanzaría para absorber su trabajo.' : 'El servicio seguiría funcionando.'}`;
  });
}
