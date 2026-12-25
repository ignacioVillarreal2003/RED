import { Component, computed, signal } from '@angular/core';

/** Reflexión interna total: el rayo rebota si el ángulo es suficientemente rasante. */
@Component({
  selector: 'lab-fiber',
  template: `<div class="lab"><svg viewBox="0 0 640 190" role="img" [attr.aria-label]="ok() ? 'La luz queda atrapada en el núcleo' : 'La luz escapa por el revestimiento'"><rect class="cl" x="0" y="20" width="640" height="150" rx="8" /><rect class="co" x="0" y="55" width="640" height="80" /><path [class.esc]="!ok()" [attr.d]="d()" /><text x="12" y="44">Revestimiento</text><text x="12" y="162">Revestimiento</text><text x="628" y="78" text-anchor="end">Núcleo</text></svg>
    <label class="field"><span>Ángulo de la luz respecto del eje <output>{{ a() }}°</output></span><input type="range" min="2" max="20" [value]="a()" (input)="a.set(+$any($event.target).value)"></label>
    <p class="say" aria-live="polite">@if (ok()) { <strong>La luz queda atrapada.</strong> Llega tan rasante al borde del núcleo que se refleja por completo, rebote tras rebote, casi sin perder energía. } @else { <strong>La luz se escapa.</strong> Con un ángulo mayor que unos 9°, parte de la luz atraviesa el borde en cada rebote. Es lo que pasa cuando una fibra se dobla demasiado. }</p></div>`,
  styles: `svg{width:100%;height:auto;margin-bottom:.8rem}.cl{fill:color-mix(in oklab,var(--ink-2) 22%,var(--bg))}.co{fill:var(--bg)}path{fill:none;stroke:var(--acc);stroke-width:4}.esc{stroke:var(--bad)}svg text{font-size:13px}@media(max-width:680px){svg text{font-size:26px}}`,
})
export class FiberLab {
  protected readonly a = signal(6);
  protected readonly ok = computed(() => this.a() <= 9);
  protected readonly d = computed(() => {
    const m = Math.tan((this.a() * Math.PI) / 180) * 5;
    let x = 0, y = 95, s = -1, p = 'M0 95';
    if (!this.ok()) return `M0 95L${40 / m} 55L${75 / m} 20`;
    while (x < 640) { const t = s < 0 ? 55 : 135, dx = Math.abs(t - y) / m, e = Math.min(dx, 640 - x); x += e; y += s * m * e; p += `L${x} ${y}`; s = -s; }
    return p;
  });
}
