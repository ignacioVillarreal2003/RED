import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MODULES, tone } from '../data/curriculum';
import { LiveCable } from '../ui/live-cable';
import { PairLine } from '../ui/pair-line';
import { Icon } from '../ui/icons';

const TITLE = 'Entiende una red desde el primer bit';

@Component({
  selector: 'app-home',
  imports: [RouterLink, PairLine, LiveCable, Icon],
  template: `
    <section class="hero">
      <div class="txt">
        <h1 [attr.aria-label]="title">@for (w of words; track $index) {<span class="w" aria-hidden="true">@for (l of w; track $index) {<span class="l" [attr.data-b]="l.b" [style.animation-delay.ms]="l.d" [style.--d]="l.d + 'ms'">{{ l.c }}</span>}</span>{{ ' ' }}}</h1>
        <p>Qué viaja por una red, por dónde, quién lo mueve y cómo se arma y protege la de una casa. Con simuladores para probar cada idea.</p>
        <div class="row">
          <a class="btn pri" routerLink="/" fragment="modulos">Ver los módulos</a>
          <a class="btn" routerLink="/glosario">Glosario</a>
        </div>
      </div>
      <app-live-cable />
    </section>
    <section class="mods" id="modulos">
      <h2>Módulos</h2>
      <ul>
        @for (m of modules; track m.n) {
          <li [attr.data-mod]="tone(m.n)">
            <app-icon [name]="m.icon" [size]="52" />
            <h3><a [routerLink]="'/' + m.lessons[0].slug">{{ m.title }}</a></h3>
            <p>{{ m.summary }}</p>
            <app-pair-line [width]="700" />
          </li>
        }
      </ul>
    </section>`,
  styles: `
    :host{display:block;max-width:1240px;margin:0 auto;padding:4.5rem 2.5rem 6rem}
    .hero{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:3rem;align-items:center;margin-bottom:4.5rem}
    h1{font-size:clamp(2.6rem,5.6vw,4.8rem);line-height:.98;letter-spacing:-.04em;margin:0 0 1.5rem}
    .w{display:inline-block;white-space:nowrap}.l{position:relative;display:inline-block;animation:letra .25s both}
    .l::before{content:attr(data-b);position:absolute;inset:0;display:grid;place-items:center;font:600 .72em var(--mono);color:var(--p1);animation:cero .3s var(--d) both}.w:nth-child(3n+2) .l::before{color:var(--p2)}.w:nth-child(3n) .l::before{color:var(--p3)}
    @keyframes letra{from{color:transparent}}@keyframes cero{to{opacity:0;transform:translateY(-.35em)}}
    .txt p{font-size:1.2rem;line-height:1.5;color:var(--ink-2);margin:0 0 1.5rem;max-width:34rem}
    a.btn{text-decoration:none;color:var(--ink);display:inline-flex;align-items:center;line-height:1.3}a.btn.pri{color:var(--bg)}
    app-live-cable{height:480px}
    .mods h2{font-size:2.1rem;margin:0 0 1.4rem}
    ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,265px),1fr));gap:1.25rem}
    li{position:relative;display:flex;flex-direction:column;overflow:hidden;background:var(--tint);border-radius:14px;padding:1.5rem 1.4rem 0;transition:transform .18s ease}
    li:hover{transform:translateY(-3px)}li app-icon{color:var(--acc);margin-bottom:1.6rem}
    h3{margin:0 0 .6rem;font-size:1.4rem}h3 a{color:var(--ink);text-decoration:none}h3 a::after{content:'';position:absolute;inset:0;border-radius:14px}
    h3 a:focus-visible{outline:none}h3 a:focus-visible::after{outline:2px solid var(--acc);outline-offset:-3px}li:hover h3 a{color:var(--acc)}
    li p{margin:0 0 1.6rem;color:var(--ink-2);line-height:1.5}li app-pair-line{margin:auto -1.4rem 1.1rem}li:is(:hover,:focus-within) app-pair-line{animation:onda 1.1s linear infinite}@keyframes onda{to{transform:translateX(-40px)}}li app-pair-line{width:calc(100% + 2.8rem + 40px)}
    @media(prefers-reduced-motion:reduce){li,li:hover{transition:none;transform:none}.l,.l::before,li:is(:hover,:focus-within) app-pair-line{animation:none}.l::before{display:none}}
    @media(max-width:820px){:host{padding:2.4rem 1.1rem 4rem}.hero{grid-template-columns:minmax(0,1fr);gap:1.6rem;margin-bottom:2.6rem}app-live-cable{height:auto;aspect-ratio:640/460;margin-bottom:2.4rem}li app-icon{margin-bottom:1rem}}`,
})
export class Home {
  protected readonly modules = MODULES;
  protected readonly tone = tone;
  /** Cada letra del título aparece primero como un bit. */
  protected readonly words = TITLE.split(' ').map((w, i, all) => {
    const from = all.slice(0, i).join(' ').length;
    return [...w].map((c, k) => ({ c, b: (from + k * 3) % 5 % 2, d: 200 + (from + k) * 38 }));
  });
  protected readonly title = TITLE;
}
