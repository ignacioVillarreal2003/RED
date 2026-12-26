import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { COURSES, modulesOf } from '../data/curriculum';
import { PairLine } from '../ui/pair-line';
import { Icon } from '../ui/icons';

/** Todos los cursos, con sus módulos. */
@Component({
  selector: 'app-courses',
  imports: [RouterLink, PairLine, Icon],
  template: `
    <h1>Cursos</h1>
    @for (c of courses; track c.n) {
      <article [attr.data-mod]="c.n">
        <app-icon [name]="c.icon" [size]="64" />
        <div>
          <h2><a [routerLink]="'/cursos/' + c.slug">{{ c.title }}</a></h2>
          <p>{{ c.summary }}</p>
          <ul [attr.aria-label]="'Módulos de ' + c.title">@for (m of c.modules; track m.n) { <li><a [routerLink]="'/' + m.lessons[0].slug">{{ m.title }}</a></li> }</ul>
        </div>
        <app-pair-line [width]="1400" />
      </article>
    }`,
  styles: `
    :host{display:block;max-width:1240px;margin:0 auto;padding:3.4rem 2.5rem 6rem}
    h1{font-size:clamp(2.4rem,5vw,3.8rem);line-height:1;letter-spacing:-.035em;margin:0 0 2rem}
    article{position:relative;overflow:hidden;display:grid;grid-template-columns:auto minmax(0,1fr);gap:1.8rem 2.2rem;background:var(--tint);border-radius:18px;padding:2.2rem 2.2rem 0}article+article{margin-top:1.4rem}
    article app-icon{color:var(--acc)}h2{margin:0 0 .6rem;font-size:clamp(1.5rem,2.6vw,2.1rem);letter-spacing:-.025em}h2 a{color:var(--ink);text-decoration:none}h2 a:hover{color:var(--acc);text-decoration:underline}
    article p{margin:0 0 1.2rem;font-size:1.1rem;line-height:1.5;color:var(--ink-2);max-width:44rem}
    ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:.45rem 1.5rem}li a{display:block;padding:.2rem 0;color:var(--ink)}li a:hover{color:var(--acc)}
    article app-pair-line{grid-column:1/-1;margin:0 -2.2rem 1.2rem}
    @media(max-width:820px){:host{padding:2.2rem 1.1rem 4rem}article{grid-template-columns:minmax(0,1fr);gap:1rem;padding:1.5rem 1.2rem 0}article app-pair-line{margin-inline:-1.2rem}}`,
})
export class CoursesPage {
  protected readonly courses = COURSES.map(c => ({ ...c, modules: modulesOf(c.n) }));
}
