import { ViewportScroller } from '@angular/common';
import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { LESSONS, tone } from './data/curriculum';
import { Search } from './ui/search';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Search],
  host: { '[attr.data-mod]': 'mod()', '(document:keydown)': 'keys($event)' },
  template: `
    <a class="skip" href="#contenido" (click)="skip($event)">Saltar al contenido</a>
    <header class="top">
      @if (current()) {<button #menu class="ib menu" type="button" (click)="open.set(!open())" [attr.aria-expanded]="open()" aria-controls="indice">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="open() ? 'M6 6l12 12M18 6L6 18' : 'M4 7h16M4 12h16M4 17h16'" /></svg>
        <span class="sr">{{ open() ? 'Cerrar índice' : 'Abrir índice' }}</span>
      </button>}
      <a class="brand" routerLink="/"><img src="favicon.svg" width="26" height="26" alt=""><span>Redes<span class="lg">, desde el bit</span></span></a>
      <button class="find" type="button" (click)="search().show()"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 16l4 4" /></svg><span>Buscar</span><kbd>Ctrl K</kbd></button>
      <a class="gl" routerLink="/glosario" routerLinkActive="on" ariaCurrentWhenActive="page">Glosario</a>
      <button class="ib" type="button" (click)="flip()"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4a8 8 0 1 0 0 16zM12 4a8 8 0 0 1 0 16" /></svg><span class="sr">Cambiar entre tema claro y oscuro</span></button>
    </header>
    <div class="shell" [class.home]="!current()">
      @if (current(); as m) {<nav class="side" id="indice" [attr.aria-label]="m.title" [class.open]="open()">
        <p class="mt">{{ m.title }}</p>
        <ol>
          @for (l of m.lessons; track l.slug) {
            @if (l.kind && !m.lessons[$index - 1]?.kind) { <li class="sep">Ampliar y practicar</li> }
            @if (l.kind === 'visual' && m.lessons[$index - 1]?.kind !== 'visual') { <li class="sep">Ver y experimentar</li> }
            <li><a [routerLink]="'/' + l.slug" routerLinkActive="on" ariaCurrentWhenActive="page">{{ l.title }}</a></li>
          }
        </ol>
      </nav>}
      @if (open()) { <div class="veil" (click)="open.set(false)"></div> }
      <main id="contenido" tabindex="-1" #main><router-outlet /></main>
    </div>
    <app-search />
  `,
  styles: `
    :host{display:block}
    .skip{position:fixed;top:-60px;left:12px;z-index:60;background:var(--ink);color:var(--bg);padding:.6rem 1rem;border-radius:8px}.skip:focus{top:10px}
    .top{position:sticky;top:0;z-index:30;height:var(--top);display:flex;align-items:center;gap:.6rem;padding:0 1.25rem;background:var(--bg);border-bottom:1px solid var(--line)}
    .brand{display:flex;align-items:center;gap:.6rem;font-weight:700;color:var(--ink);text-decoration:none;margin-right:auto;white-space:nowrap}
    svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
    .ib{border:0;background:none;width:42px;height:42px;display:grid;place-items:center;border-radius:8px}.ib:hover{background:var(--soft)}
    .menu{display:none}
    .find{display:flex;align-items:center;gap:.55rem;height:48px;font-size:1.08rem;border:1px solid var(--line);background:var(--soft);color:var(--ink-2);border-radius:12px;padding:0 1rem;width:min(520px,46vw)}.find:hover{border-color:var(--ink-2)}.find svg{width:21px}
    kbd{font:500 .8rem var(--mono);margin-left:auto;white-space:nowrap}
    .gl{color:var(--ink);text-decoration:none;padding:.5rem .7rem;border-radius:8px}.gl:hover,.gl.on{background:var(--soft)}
    .shell{display:grid;grid-template-columns:290px minmax(0,1fr)}.shell.home{grid-template-columns:minmax(0,1fr)}
    .side{position:sticky;top:var(--top);height:calc(100dvh - var(--top));overflow-y:auto;padding:1.4rem 1rem 3rem 1.25rem;border-right:1px solid var(--line);font-size:.97rem;line-height:1.35;scrollbar-width:thin}
    .mt{margin:0 0 .6rem;font-weight:700;font-size:1.08rem;color:var(--acc)}
    ol{list-style:none;margin:0;padding:0}
    li{position:relative;padding-left:.8rem}
    li::before{content:'';position:absolute;left:0;top:0;bottom:0;width:2px;background:var(--line)}
    li a{display:block;padding:.42rem .5rem;border-radius:6px;color:var(--ink-2);text-decoration:none}li a:hover{color:var(--ink);background:var(--soft)}
    li a.on{color:var(--acc);font-weight:650;background:var(--tint)}
    li.sep{padding:1.1rem 0 .4rem .5rem;font-size:.9rem;font-weight:650;color:var(--ink-2)}li.sep::before{content:none}
    main{min-width:0;outline:none}.home main{overflow-x:clip}
    .veil{display:none}
    @media(max-width:1000px){
      .shell{grid-template-columns:minmax(0,1fr)}.menu{display:grid;margin-left:-.6rem}
      .side{position:fixed;z-index:25;left:0;width:min(330px,88vw);background:var(--bg);transform:translateX(-102%);visibility:hidden;transition:transform .22s ease,visibility .22s}
      .side.open{transform:none;visibility:visible}
      .veil{display:block;position:fixed;inset:var(--top) 0 0;background:rgb(10 18 26/.45);z-index:20}
    }
    @media(max-width:680px){.lg{display:none}.top{padding:0 1rem;gap:.2rem}.find{width:42px;padding:0;justify-content:center;border:0;background:none;color:var(--ink)}.find span,kbd{display:none}.find svg{width:22px}}
  `,
})
export class App {
  protected readonly open = signal(false);
  protected readonly search = viewChild.required(Search);
  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');
  private readonly menu = viewChild.required<ElementRef<HTMLElement>>('menu');
  private readonly url = signal('/');
  private readonly path = computed(() => this.url().split(/[?#]/)[0]);
  /** Módulo abierto. Fuera de los temas no hay índice lateral. */
  protected readonly current = computed(() => LESSONS.find(l => l.path === this.path())?.module);
  protected readonly mod = computed(() => tone(this.current()?.n ?? 1));

  constructor() {
    inject(ViewportScroller).setOffset(() => [0, 92 + (document.querySelector<HTMLElement>('[data-pegado]')?.offsetHeight ?? 0)]); // barra superior, barra fija de la página y algo de aire
    let first = true;
    inject(Router).events.subscribe(e => {
      if (!(e instanceof NavigationEnd)) return;
      const samePage = this.url().split('#')[0] === e.urlAfterRedirects.split('#')[0];
      this.url.set(e.urlAfterRedirects);
      this.open.set(false);
      if (!first && !samePage) this.main().nativeElement.focus({ preventScroll: true });
      first = false;
    });
  }
  protected skip(e: Event) { e.preventDefault(); this.main().nativeElement.focus(); }
  protected keys(e: KeyboardEvent) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); this.search().show(); }
    if (e.key === 'Escape' && this.open()) { this.open.set(false); this.menu().nativeElement.focus(); }
  }
  protected flip() {
    const root = document.documentElement;
    const dark = root.dataset['theme'] ? root.dataset['theme'] === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset['theme'] = dark ? 'light' : 'dark';
    try { localStorage.setItem('redes.tema', root.dataset['theme']); } catch { /* sin almacenamiento */ }
  }
}
