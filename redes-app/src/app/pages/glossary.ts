import { Component, ElementRef, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TERMS } from '../data/terms';
import { COURSES, modulesOf, tone } from '../data/curriculum';
import { termId } from '../ui/search';

const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/** Divide un texto en trozos; los impares coinciden con la búsqueda. */
function split(text: string, q: string): string[] {
  // Letra a letra, para que las posiciones coincidan aunque haya tildes.
  const hay = [...text].map(c => plain(c)[0] ?? c).join(''), out: string[] = [];
  let from = 0;
  for (let i = q ? hay.indexOf(q) : -1; i >= 0; i = hay.indexOf(q, from)) {
    out.push(text.slice(from, i), text.slice(i, i + q.length));
    from = i + q.length;
  }
  return [...out, text.slice(from)];
}

/** Todos los términos en una página, con búsqueda, filtro por módulo y salto por letra. */
@Component({
  selector: 'app-glossary',
  imports: [RouterLink],
  host: { '(window:scroll)': 'spy()' },
  template: `
    <header><h1>Glosario</h1><p>{{ all.length }} términos de redes en pocas palabras, cada uno con un enlace a la página que lo explica.</p></header>
    @for (c of courses; track c.n) { <p class="cn" [id]="'curso-' + c.n">{{ c.title }}</p>
    <div class="mods" role="group" [attr.aria-labelledby]="'curso-' + c.n">
      @if ($first) { <button type="button" [attr.aria-pressed]="!mod()" (click)="pick(0)">Todos</button> }
      @for (m of c.modules; track m.n) { <button type="button" [attr.data-mod]="tone(m.n)" [attr.aria-pressed]="mod() === m.n" (click)="pick(m.n)">{{ m.title }}</button> }
    </div> }
    <div class="bar" data-pegado>
      <div class="q">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 16l4 4" /></svg>
        <input #f type="text" autocomplete="off" spellcheck="false" aria-label="Buscar un término" placeholder="Buscar un término" [value]="q()" (input)="type(f.value)" (keydown.escape)="type('')">
        @if (q()) { <button type="button" (click)="type(''); f.focus()"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" /></svg><span class="sr">Borrar búsqueda</span></button> }
      </div>
      <nav aria-label="Ir a una letra">
        @for (k of letters; track k) {
          @if (has().has(k)) { <a routerLink="/glosario" [fragment]="'letra-' + k" [class.on]="here() === k">{{ k }}</a> } @else { <span aria-hidden="true">{{ k }}</span> }
        }
      </nav>
    </div>
    <p class="sr" aria-live="polite">{{ list().length }} resultados</p>
    @for (s of groups(); track s.k) {
      <section [id]="'letra-' + s.k"><h2>{{ s.k }}</h2>
        <dl>@for (g of s.v; track g.term) {
          <div [id]="g.id" [attr.data-mod]="tone(g.page.module.n)">
            <dt>@for (x of g.t; track $index) {@if ($odd) {<mark>{{ x }}</mark>} @else {{{ x }}}}@if (g.alt) { <span>@for (x of g.a; track $index) {@if ($odd) {<mark>{{ x }}</mark>} @else {{{ x }}}}</span> }</dt>
            <dd>@for (x of g.d; track $index) {@if ($odd) {<mark>{{ x }}</mark>} @else {{{ x }}}}</dd>
            <dd><a [routerLink]="g.page.path">{{ g.page.title }}</a></dd>
          </div> }</dl>
      </section>
    } @empty {
      <div class="none"><p>Ningún término coincide con «{{ q() }}»{{ mod() ? ' en este módulo' : '' }}.</p><button class="btn" type="button" (click)="q.set(''); pick(0)">Ver todos los términos</button></div>
    }`,
  styles: `
    :host{display:block;max-width:1240px;padding:3.2rem 2.5rem 6rem;margin:0 auto}
    h1{font-size:clamp(2.6rem,5.6vw,4.4rem);letter-spacing:-.04em;line-height:1;margin:0 0 1rem}header p{font-size:1.2rem;line-height:1.5;color:var(--ink-2);margin:0 0 1.8rem;max-width:38rem}
    svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
    .cn{margin:1.2rem 0 .5rem;font-weight:650;color:var(--ink-2)}
    .mods{display:flex;flex-wrap:wrap;gap:.5rem;margin-bottom:.6rem}.mods button{border:1px solid var(--line);background:none;border-radius:99px;padding:.45rem 1rem;line-height:1.3}
    .mods button:hover{border-color:var(--acc);color:var(--acc)}.mods button[aria-pressed='true']{background:var(--acc);border-color:var(--acc);color:var(--bg);font-weight:650}
    .bar{position:sticky;top:var(--top);z-index:10;display:flex;align-items:center;gap:.6rem 1.6rem;background:var(--bg);padding:.8rem 0;border-bottom:1px solid var(--line)}
    .q{position:relative;flex:1 1 300px;min-width:0;color:var(--ink-2)}.q>svg{position:absolute;left:1rem;top:13px;pointer-events:none}
    .q input{width:100%;height:48px;border:1px solid var(--line);background:var(--soft);color:var(--ink);border-radius:12px;padding:0 3rem;font-size:1.08rem}
    .q button{position:absolute;right:4px;top:4px;width:40px;height:40px;display:grid;place-items:center;border:0;background:none;border-radius:8px}.q button:hover{color:var(--ink)}
    nav{display:flex;scrollbar-width:none}nav a,nav span{width:30px;height:40px;flex:none;display:grid;place-items:center;border-radius:7px;text-decoration:none}
    nav a{color:var(--ink);font-weight:650}nav a:hover{background:var(--soft)}nav a.on{background:var(--ink);color:var(--bg)}nav span{color:var(--ink-2);opacity:.45}
    section{display:grid;grid-template-columns:7rem minmax(0,1fr);padding:2.4rem 0 1.6rem}section+section{border-top:1px solid var(--line)}
    h2{position:sticky;top:calc(var(--top) + 98px);align-self:start;margin:0;font-size:4rem;line-height:.8;letter-spacing:-.04em}
    dl{margin:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:2rem 2.6rem}
    dl div{border-radius:4px;min-width:0}dl div:target{background:var(--tint);box-shadow:0 0 0 14px var(--tint)}
    dt{font-weight:700;font-size:1.22rem;line-height:1.3;overflow-wrap:break-word}dt span{font-weight:400;font-size:1rem;color:var(--ink-2);margin-left:.35rem}
    dd{margin:.3rem 0 0;line-height:1.55}dd a{font-size:.97rem}mark{background:color-mix(in oklab,var(--acc) 28%,var(--bg));color:inherit;border-radius:3px}
    .none{padding:3rem 0}.none p{font-size:1.2rem;margin:0 0 1rem}
    @media(max-width:1180px){.bar{flex-direction:column;align-items:stretch}.q{flex:none}nav{overflow-x:auto}nav a,nav span{flex:1 0 30px}h2{top:calc(var(--top) + 146px)}}
    @media(max-width:680px){:host{padding:2rem 1.1rem 4rem}.mods{flex-wrap:nowrap;overflow-x:auto;margin-inline:-1.1rem;padding:2px 1.1rem;scrollbar-width:none}.mods button{flex:none}nav a,nav span{flex-basis:36px;height:42px}section{display:block;padding:1.8rem 0}h2{position:static;font-size:2.6rem;margin-bottom:1.2rem;line-height:1}}`,
})
export class GlossaryPage {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly courses = COURSES.map(c => ({ ...c, modules: modulesOf(c.n) }));
  protected readonly tone = tone;
  protected readonly q = signal('');
  protected readonly mod = signal(0);
  protected readonly here = signal('');
  protected readonly all = TERMS.map(g => ({ ...g, id: termId(g.term), k: plain(g.term)[0].toUpperCase() }))
    .sort((a, b) => a.term.localeCompare(b.term, 'es'));
  protected readonly letters = [...new Set([...'ABCDEFGHIJKLMNOPQRSTUVWXYZ', ...this.all.map(g => g.k)])].sort();
  protected readonly list = computed(() => {
    const q = plain(this.q().trim()), n = this.mod();
    return this.all.filter(g => (!n || g.page.module.n === n) && [g.term, g.alt, g.def].some(s => plain(s).includes(q)))
      .map(g => ({ ...g, t: split(g.term, q), a: split(g.alt, q), d: split(g.def, q) }));
  });
  protected readonly has = computed(() => new Set(this.list().map(g => g.k)));
  protected readonly groups = computed(() => [...this.has()].sort().map(k => ({ k, v: this.list().filter(g => g.k === k) })));

  protected type(v: string) { this.q.set(v); this.rewind(); }
  protected pick(n: number) { this.mod.set(n); this.rewind(); }
  /** Al filtrar con la página bajada, vuelve al principio de los resultados. */
  private rewind() {
    const bar = this.el.querySelector<HTMLElement>('.bar')!, top = bar.previousElementSibling!.getBoundingClientRect().bottom + scrollY - 60;
    if (scrollY > top) scrollTo({ top });
    this.here.set('');
  }
  protected spy() {
    let k = '';
    if (scrollY > 40) for (const s of this.el.querySelectorAll('section')) { if (s.getBoundingClientRect().top > 260) break; k = s.id.slice(6); }
    // Las últimas letras no alcanzan a subir: al final de la página manda la letra elegida.
    const asked = location.hash.match(/^#letra-(.)$/)?.[1];
    if (asked && asked > k && this.has().has(asked) && innerHeight + scrollY >= document.documentElement.scrollHeight - 2) k = asked;
    if (k === this.here()) return;
    this.here.set(k);
    const nav = this.el.querySelector('nav')!, a = [...nav.children].find(x => x.textContent === k) as HTMLElement | undefined;
    if (a && nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: a.offsetLeft - nav.offsetLeft - nav.clientWidth / 2 });
  }
}
