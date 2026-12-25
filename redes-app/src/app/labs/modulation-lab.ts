import { Component, computed, signal } from '@angular/core';

const B = [1, 0, 1, 1, 0, 0, 1, 0];
/** Tres maneras de escribir bits sobre una onda. */
@Component({
  selector: 'lab-modulation',
  template: `<div class="lab"><div class="row" role="group" aria-label="Qué se modifica">@for (k of K; track k[0]; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="m() === i" (click)="m.set(i)">{{ k[0] }}</button> }</div>
    <svg viewBox="0 0 640 170" role="img" [attr.aria-label]="'Bits escritos cambiando la ' + K[m()][0].toLowerCase()">@for (b of B; track $index; let i = $index) { <rect [class.o]="b" [attr.x]="i * 80" y="0" width="80" height="170" /><text [attr.x]="i * 80 + 40" y="24" text-anchor="middle">{{ b }}</text> }<path [attr.d]="d()" /></svg>
    <p class="say" aria-live="polite"><strong>{{ K[m()][0] }}.</strong> {{ K[m()][1] }}</p></div>`,
  styles: `svg{width:100%;height:auto;margin-top:1rem;border-radius:8px}rect{fill:var(--bg)}.o{fill:var(--tint)}path{fill:none;stroke:var(--acc);stroke-width:3}svg text{font:700 18px var(--mono)}@media(max-width:680px){svg text{font-size:26px}}`,
})
export class ModulationLab {
  protected readonly B = B;
  protected readonly m = signal(0);
  protected readonly K = [['Amplitud', 'La onda es alta para el 1 y baja para el 0. Es fácil de entender y también la más sensible al ruido, porque el ruido altera justamente la altura.'], ['Frecuencia', 'La onda vibra más rápido para el 1 y más lento para el 0. Resiste mejor los cambios de intensidad. Bluetooth clásico usa una variante de esta técnica.'], ['Fase', 'La onda mantiene altura y ritmo, pero el 0 arranca invertido respecto del 1. Observa el quiebre en cada cambio de bit. Wi-Fi combina fase y amplitud para representar varios bits con cada símbolo.']];
  protected readonly d = computed(() => 'M' + Array.from({ length: 641 }, (_, x) => {
    const b = B[Math.min(7, Math.floor(x / 80))], u = ((x % 80) / 80) * Math.PI * 2, m = this.m();
    const s = m === 0 ? (b ? 1 : .28) * Math.sin(3 * u) : m === 1 ? Math.sin((b ? 5 : 2) * u) : (b ? 1 : -1) * Math.sin(3 * u);
    return `${x} ${(98 - s * 52).toFixed(1)}`;
  }).join('L'));
}
