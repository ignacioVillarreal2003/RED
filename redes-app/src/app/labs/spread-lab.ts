import { Component, computed, signal } from '@angular/core';

/** Reparto de un archivo a 64 equipos, desde un servidor o entre pares. */
@Component({
  selector: 'lab-spread',
  template: `<div class="lab"><div class="two">@for (s of sides(); track s.t) { <div><p><strong>{{ s.t }}</strong>: {{ s.n }} de 64</p><div class="g" role="img" [attr.aria-label]="s.t + ', ' + s.n + ' equipos con el archivo'">@for (i of cells; track i) { <i [class.on]="i < s.n" [class.new]="i < s.n && i >= s.p"></i> }</div></div> }</div>
    <div class="row"><button class="btn pri" type="button" [disabled]="r() >= 64" (click)="r.set(r() + 1)">Siguiente ronda</button><button class="btn" type="button" (click)="r.set(0)">Volver a empezar</button><span class="num">Ronda {{ r() }}</span></div>
    <p class="say" aria-live="polite">{{ msg() }}</p></div>`,
  styles: `.g{display:grid;grid-template-columns:repeat(8,1fr);gap:5px;margin:.6rem 0 1.1rem;max-width:300px}i{aspect-ratio:1;border-radius:50%;background:var(--bg);border:2px solid var(--line)}.on{background:color-mix(in oklab,var(--acc) 50%,var(--bg));border-color:var(--acc)}.new{background:var(--acc)}`,
})
export class SpreadLab {
  protected readonly cells = Array.from({ length: 64 }, (_, i) => i);
  protected readonly r = signal(0);
  protected readonly sides = computed(() => { const r = this.r(), p = (k: number) => (k < 0 ? 0 : Math.min(64, 2 ** k - 1)), s = (k: number) => Math.max(0, Math.min(64, k)); return [{ t: 'Un servidor', n: s(r), p: s(r - 1) }, { t: 'Entre pares', n: p(r), p: p(r - 1) }]; });
  protected readonly msg = computed(() => { const r = this.r(); return r === 0 ? 'En cada ronda, quien tiene el archivo puede enviar una copia. Al principio solo lo tiene el servidor o quien lo publicó.' : r < 7 ? `El servidor entregó ${r === 1 ? 'una copia' : r + ' copias'}. Entre pares, todos los que ya la tienen ayudan, y la cantidad se duplica.` : r < 64 ? `Entre pares terminó en la ronda 7. Al servidor le faltan ${64 - r} rondas.` : 'El servidor necesitó 64 rondas para lo que los pares hicieron en 7.'; });
}
