import { Component, DestroyRef, ElementRef, afterNextRender, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { courseOf, findLesson } from '../data/curriculum';
import { PairLine } from './pair-line';

/** Marco común de una página: encabezado e índice interno. */
@Component({
  selector: 'app-lesson',
  imports: [RouterLink, PairLine],
  template: `
    <div class="grid">
      <article>
        <header>
          <p class="where"><a [routerLink]="'/cursos/' + course().slug">{{ course().title }}</a><span aria-hidden="true">/</span>{{ l().module.title }}</p>
          <h1>{{ l().title }}</h1>
          <p class="lead">{{ l().lead }}</p>
          <app-pair-line [width]="120" />
        </header>
        <details class="mini"><summary>En esta página</summary>
          <ul>@for (h of heads(); track h.id) { <li><a [routerLink]="[]" [fragment]="h.id">{{ h.text }}</a></li> }</ul></details>
        <div class="prose"><ng-content /></div>
      </article>
      <nav class="toc" aria-label="En esta página">
        <p>En esta página</p>
        <ul>@for (h of heads(); track h.id) { <li [class.on]="h.id === cur()"><a [routerLink]="[]" [fragment]="h.id" [attr.aria-current]="h.id === cur() ? 'location' : null">{{ h.text }}</a></li> }</ul>
      </nav>
    </div>`,
  styles: `
    .grid{display:grid;grid-template-columns:minmax(0,52rem) 210px;gap:4rem;justify-content:center;padding:3.2rem 2.5rem 5rem}
    article{min-width:0}
    .where{margin:0 0 1rem;color:var(--acc);font-weight:600;line-height:1.4}.where a{color:var(--ink-2);font-weight:450;text-decoration:none}.where a:hover{color:var(--acc);text-decoration:underline}.where span{color:var(--ink-2);margin:0 .4rem}
    h1{font-size:clamp(2.2rem,4.6vw,3.4rem);margin:0 0 1.1rem;letter-spacing:-.03em;line-height:1.04}
    .lead{font-size:1.35rem;line-height:1.45;color:var(--ink-2);max-width:40rem;margin:0 0 1.6rem;text-wrap:pretty}
    header app-pair-line{display:block;margin-bottom:2.8rem}
    .toc{position:sticky;top:calc(var(--top) + 3rem);align-self:start;font-size:.93rem;line-height:1.35;max-height:calc(100dvh - 8rem);overflow:auto}
    .toc p{margin:0 0 .6rem;font-weight:650}.toc ul{list-style:none;margin:0;padding:0}
    .toc a{display:block;padding:.35rem 0 .35rem .8rem;border-left:2px solid var(--line);color:var(--ink-2);text-decoration:none}.toc a:hover{color:var(--ink)}
    .toc .on a{border-color:var(--acc);color:var(--acc);font-weight:600}
    .mini{display:none;max-width:40rem;margin:-1rem 0 2.4rem;border-block:1px solid var(--line)}.mini summary{padding:.8rem 0;font-weight:650;cursor:pointer}.mini ul{list-style:none;margin:0;padding:0 0 .8rem}.mini a{display:block;padding:.4rem 0;color:var(--ink-2);text-decoration:none}.mini a:hover{color:var(--acc)}
    @media(max-width:1280px){.grid{grid-template-columns:minmax(0,52rem);}.toc{display:none}.mini{display:block}}
    @media(max-width:680px){.grid{padding:2rem 1.1rem 4rem}.lead{font-size:1.18rem}}
  `,
})
export class LessonFrame {
  readonly slug = input.required<string>();
  protected readonly l = computed(() => findLesson(this.slug()));
  protected readonly course = computed(() => courseOf(this.l().module.n));
  protected readonly heads = signal<{ id: string; text: string }[]>([]);
  protected readonly cur = signal('');

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement, destroy = inject(DestroyRef);
    afterNextRender(() => {
      const hs = [...host.querySelectorAll<HTMLElement>('.prose > h2[id]')];
      this.heads.set(hs.map(h => ({ id: h.id, text: h.textContent!.trim() })));
      const update = () => {
        const passed = hs.filter(h => h.getBoundingClientRect().top < 160);
        this.cur.set((passed.at(-1) ?? hs[0])?.id ?? '');
      };
      update();
      addEventListener('scroll', update, { passive: true });
      destroy.onDestroy(() => removeEventListener('scroll', update));
    });
  }
}
