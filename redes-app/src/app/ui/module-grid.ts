import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Module, tone } from '../data/curriculum';
import { Icon } from './icons';
import { PairLine } from './pair-line';

/** Tarjetas de los módulos de un curso. */
@Component({
  selector: 'app-module-grid',
  imports: [RouterLink, PairLine, Icon],
  template: `<ul>
        @for (m of modules(); track m.n) {
          <li [attr.data-mod]="tone(m.n)">
            <app-icon [name]="m.icon" [size]="52" />
            <h3><a [routerLink]="'/' + m.lessons[0].slug">{{ m.title }}</a></h3>
            <p>{{ m.summary }}</p>
            <app-pair-line [width]="700" />
          </li>
        }
      </ul>`,
  styles: `
    ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,265px),1fr));gap:1.25rem}
    li{position:relative;display:flex;flex-direction:column;overflow:hidden;background:var(--tint);border-radius:14px;padding:1.5rem 1.4rem 0;transition:transform .18s ease}
    li:hover{transform:translateY(-3px)}li app-icon{color:var(--acc);margin-bottom:1.6rem}
    h3{margin:0 0 .6rem;font-size:1.4rem}h3 a{color:var(--ink);text-decoration:none}h3 a::after{content:'';position:absolute;inset:0;border-radius:14px}
    h3 a:focus-visible{outline:none}h3 a:focus-visible::after{outline:2px solid var(--acc);outline-offset:-3px}li:hover h3 a{color:var(--acc)}
    li p{margin:0 0 1.6rem;color:var(--ink-2);line-height:1.5}li app-pair-line{margin:auto -1.4rem 1.1rem}li:is(:hover,:focus-within) app-pair-line{animation:onda 1.1s linear infinite}@keyframes onda{to{transform:translateX(-40px)}}li app-pair-line{width:calc(100% + 2.8rem + 40px)}
    @media(prefers-reduced-motion:reduce){li,li:hover{transition:none;transform:none}li:is(:hover,:focus-within) app-pair-line{animation:none}}
    @media(max-width:820px){li app-icon{margin-bottom:1rem}}`,
})
export class ModuleGrid {
  readonly modules = input.required<Module[]>();
  protected readonly tone = tone;
}
