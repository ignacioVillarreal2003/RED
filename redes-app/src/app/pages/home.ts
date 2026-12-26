import { Component } from '@angular/core';
import { LiveCable } from '../ui/live-cable';

const TITLE = 'Entiende una red desde el primer bit';

@Component({
  selector: 'app-home',
  imports: [LiveCable],
  template: `
    <section class="hero">
      <div class="txt">
        <h1 [attr.aria-label]="title">@for (w of words; track $index) {<span class="w" aria-hidden="true">@for (l of w; track $index) {<span class="l" [attr.data-b]="l.b" [style.animation-delay.ms]="l.d" [style.--d]="l.d + 'ms'">{{ l.c }}</span>}</span>{{ ' ' }}}</h1>
        <p>Qué viaja por una red, por dónde, quién lo mueve y cómo se arma y protege la de una casa. Con simuladores para probar cada idea.</p>
      </div>
      <app-live-cable />
    </section>`,
  styles: `
    :host{display:block;max-width:1240px;margin:0 auto;padding:2.5rem}
    .hero{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:3rem;align-items:center;min-height:calc(100dvh - var(--top) - 5rem)}
    h1{font-size:clamp(2.6rem,5.6vw,4.8rem);line-height:.98;letter-spacing:-.04em;margin:0 0 1.5rem}
    .w{display:inline-block;white-space:nowrap}.l{position:relative;display:inline-block;animation:letra .25s both}
    .l::before{content:attr(data-b);position:absolute;inset:0;display:grid;place-items:center;font:600 .72em var(--mono);color:var(--p1);animation:cero .3s var(--d) both}.w:nth-child(3n+2) .l::before{color:var(--p2)}.w:nth-child(3n) .l::before{color:var(--p3)}
    @keyframes letra{from{color:transparent}}@keyframes cero{to{opacity:0;transform:translateY(-.35em)}}
    .txt p{font-size:1.2rem;line-height:1.5;color:var(--ink-2);margin:0;max-width:34rem}
    app-live-cable{height:480px}
    @media(prefers-reduced-motion:reduce){.l,.l::before{animation:none}.l::before{display:none}}
    @media(max-width:820px){:host{padding:2.4rem 1.1rem}.hero{grid-template-columns:minmax(0,1fr);gap:1.6rem;min-height:0}app-live-cable{height:auto;aspect-ratio:640/460}}`,
})
export class Home {
  /** Cada letra del título aparece primero como un bit. */
  protected readonly words = TITLE.split(' ').map((w, i, all) => {
    const from = all.slice(0, i).join(' ').length;
    return [...w].map((c, k) => ({ c, b: (from + k * 3) % 5 % 2, d: 200 + (from + k) * 38 }));
  });
  protected readonly title = TITLE;
}
