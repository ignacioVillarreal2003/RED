import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { COURSES, modulesOf } from '../data/curriculum';
import { ModuleGrid } from '../ui/module-grid';

/** Portada de un curso: de qué trata y sus módulos. `n` llega desde la ruta. */
@Component({
  selector: 'page-course',
  imports: [RouterLink, ModuleGrid],
  template: `
    <header>
      <h1>{{ c().title }}</h1>
      <p class="ab">{{ c().about }}</p>
      <div class="row"><a class="btn pri" [routerLink]="'/' + modules()[0].lessons[0].slug">Empezar</a><span>{{ modules().length }} {{ modules().length === 1 ? 'módulo' : 'módulos' }}, {{ pages() }} páginas</span></div>
    </header>
    <h2>Módulos</h2>
    <app-module-grid [modules]="modules()" />`,
  styles: `
    :host{display:block;max-width:1240px;margin:0 auto;padding:3.2rem 2.5rem 6rem}
    h1{font-size:clamp(2.2rem,4.8vw,3.8rem);letter-spacing:-.035em;line-height:1.03;margin:0 0 1.2rem;max-width:20ch}
    .ab{font-size:1.2rem;line-height:1.5;color:var(--ink-2);margin:0 0 1.5rem;max-width:42rem}.row{margin-bottom:3.4rem}.row span{color:var(--ink-2)}
    a.btn{text-decoration:none;color:var(--bg);display:inline-flex;align-items:center;line-height:1.3}
    h2{font-size:1.9rem;margin:0 0 1.2rem}
    @media(max-width:820px){:host{padding:2rem 1.1rem 4rem}.row{margin-bottom:2.4rem}}`,
})
export class CoursePage {
  readonly n = input.required<number>();
  protected readonly c = computed(() => COURSES[this.n() - 1]);
  protected readonly modules = computed(() => modulesOf(this.n()));
  protected readonly pages = computed(() => this.modules().reduce((s, m) => s + m.lessons.length, 0));
}
