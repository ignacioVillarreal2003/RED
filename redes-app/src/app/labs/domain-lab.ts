import { Component, computed, signal } from '@angular/core';

/** 400 usuarios repartidos en subredes: a cuántos interrumpe una difusión. */
@Component({
  selector: 'lab-domain',
  template: `<div class="lab"><div class="row" role="group" aria-label="Cantidad de subredes">@for (k of [1, 2, 4, 8]; track k) { <button class="btn" type="button" [attr.aria-pressed]="n() === k" (click)="set(k)">{{ k === 1 ? 'Una red' : k + ' subredes' }}</button> }</div>
    <div class="d" [style.--c]="cols()" role="group" aria-label="Subredes">@for (s of nets(); track s.i) { <button type="button" [attr.aria-pressed]="hit() === s.i" [attr.aria-label]="'Enviar una difusión en ' + s.a" (click)="hit.set(s.i)"><b class="num">{{ s.a }}</b><svg [attr.viewBox]="'0 0 ' + s.w + ' ' + s.h" aria-hidden="true"><path [attr.d]="s.d" /></svg><span>{{ 400 / n() }} usuarios</span></button> }</div>
    <dl><div><dt>Reciben cada difusión</dt><dd class="num">{{ 400 / n() - 1 }}</dd></div><div><dt>Interrupciones por equipo</dt><dd class="num">{{ rate() }} por segundo</dd></div></dl>
    <p class="say" aria-live="polite">{{ msg() }}</p></div>`,
  styles: `.d{display:grid;grid-template-columns:repeat(var(--c),minmax(0,1fr));gap:.6rem;margin:1.1rem 0}.d button{border:2px solid var(--line);background:var(--bg);border-radius:12px;padding:.7rem;display:grid;gap:.4rem;text-align:left;line-height:1.3;min-width:0}.d button:hover{border-color:var(--ink-2)}.d b{font-size:.92rem;overflow-wrap:anywhere}.d span{font-size:.92rem;color:var(--ink-2)}svg{width:100%;height:auto;display:block}path{fill:var(--ink-2);opacity:.45;transition:fill .2s}[aria-pressed='true'].d,.d [aria-pressed='true']{border-color:var(--acc)}.d [aria-pressed='true'] path{fill:var(--acc);opacity:1}dl{display:flex;flex-wrap:wrap;gap:.5rem 2.4rem;margin:0 0 .4rem!important}dt{margin:0!important;font-weight:400!important;font-size:.93rem;color:var(--ink-2)}dd{margin:0!important;font-size:1.25rem}`,
})
export class DomainLab {
  protected readonly n = signal(1);
  protected readonly hit = signal(-1);
  protected set(k: number) { this.n.set(k); this.hit.set(-1); }
  protected readonly cols = computed(() => [1, 2, 2, 2][[1, 2, 4, 8].indexOf(this.n())]);
  protected readonly nets = computed(() => {
    const n = this.n(), c = n === 1 ? 40 : 20, r = 400 / n / c;
    return Array.from({ length: n }, (_, i) => { let d = ''; for (let y = 0; y < Math.ceil(r); y++) for (let x = 0; x < c && y * c + x < 400 / n; x++) d += `M${x * 10 + 2} ${y * 10 + 2}h6v6h-6z`; return { i, d, w: c * 10, h: Math.ceil(r) * 10, a: n === 1 ? '172.16.0.0/16' : `172.16.${i}.0/24` }; });
  });
  protected readonly rate = computed(() => String(Math.round((400 / this.n() - 1) / 1) / 10).replace('.', ','));
  protected readonly msg = computed(() => {
    const n = this.n(), h = this.hit();
    if (h < 0) return n === 1 ? 'Selecciona la red para enviar una difusión.' : 'Selecciona una subred para enviar una difusión desde ella.';
    return n === 1 ? 'La difusión interrumpió a los otros 399 equipos, aunque quizá le interesaba a uno solo.' : `La difusión se quedó en 172.16.${h}.0/24. El router no la dejó pasar, y ${400 - 400 / n} equipos ni se enteraron.`;
  });
}
