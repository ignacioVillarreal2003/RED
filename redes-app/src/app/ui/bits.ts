import { Component, ElementRef, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GLOSSARY } from '../data/glossary';
import { LESSONS } from '../data/curriculum';

/** Marco para diagramas y laboratorios. */
@Component({
  selector: 'app-figure',
  template: `<figure class="fig"><div class="head"><strong>{{ title() }}</strong>@if (hint()) { <span>{{ hint() }}</span> }</div><ng-content />@if (note()) { <figcaption>{{ note() }}</figcaption> }</figure>`,
  styles: `:host{display:block;margin:2.2rem 0 2.6rem}
    figure{margin:0;background:var(--soft);border-radius:14px;overflow:hidden}
    .head{padding:1.1rem 1.25rem 0;display:grid;gap:.1rem}.head strong{font-size:1.08rem}.head span{color:var(--ink-2);font-size:.97rem;line-height:1.45}
    figcaption{padding:0 1.25rem 1.1rem;color:var(--ink-2);font-size:.95rem;line-height:1.5}`,
})
export class Figure {
  readonly title = input.required<string>();
  readonly hint = input('');
  readonly note = input('');
}

/** precision: aclara un error frecuente. idea: apoyo para comprender. */
@Component({
  selector: 'app-note',
  template: `<aside><strong>{{ title() || (kind() === 'precision' ? 'Precisión' : 'Para fijar la idea') }}</strong><div><ng-content /></div></aside>`,
  styles: `:host{display:block;margin:1.8rem 0 2rem} aside{background:var(--tint);border-radius:var(--r);padding:1rem 1.25rem} strong{display:block;color:var(--acc);margin-bottom:.15rem}`,
})
export class Note {
  readonly kind = input<'precision' | 'idea'>('idea');
  readonly title = input('');
}

/** Término del glosario con definición al pasar el puntero, enfocar o tocar. */
@Component({
  selector: 'app-term',
  imports: [RouterLink],
  host: { '(mouseenter)': 'show()', '(mouseleave)': 'open.set(false)', '(focusout)': 'blur($event)', '(keydown.escape)': 'open.set(false)' },
  template: `<button type="button" [attr.aria-expanded]="open()" (click)="show()"><ng-content /></button>@if (open()) {<span class="pop" role="status" [style.left.px]="dx()"><b>{{ g().term }}</b> {{ g().def }} @if (lesson(); as l) {<a [routerLink]="l.path">Ver más</a>}</span>}`,
  styles: `:host{position:relative;display:inline}
    button{all:unset;cursor:help;border-bottom:1.5px dotted var(--acc)}button:focus-visible{outline:2px solid var(--acc);outline-offset:2px}
    .pop{position:absolute;top:100%;z-index:12;width:min(300px,78vw);background:var(--ink);color:var(--bg);padding:.75rem .95rem;border-radius:9px;font-size:.93rem;line-height:1.45;font-weight:400}
    .pop b{display:block}.pop a{color:inherit;font-weight:600}`,
})
export class Term {
  readonly t = input.required<string>();
  protected readonly open = signal(false);
  protected readonly dx = signal(0);
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly g = computed(() => {
    const g = GLOSSARY.find(x => x.term === this.t());
    if (!g) throw new Error(`Término inexistente: ${this.t()}`);
    return g;
  });
  protected readonly lesson = computed(() => LESSONS.find(l => l.source === this.g().source && l.module.dir === this.g().dir));
  protected show() {
    const x = this.el.getBoundingClientRect().left, w = Math.min(300, innerWidth * .78);
    this.dx.set(Math.min(0, innerWidth - 16 - w - x));
    this.open.set(true);
  }
  protected blur(e: FocusEvent) { if (!this.el.contains(e.relatedTarget as Node)) this.open.set(false); }
}

type Lang = 'http' | 'json' | 'html' | 'txt' | 'consola';
/** Bloque de código con resaltado mínimo, números de línea y copia. */
@Component({
  selector: 'app-code',
  template: `<div class="c"><div class="bar"><span>{{ title() }}</span><button type="button" (click)="copy()" aria-live="polite">{{ msg() }}</button></div>
    <pre tabindex="0" [attr.aria-label]="title()"><code>@for (l of lines(); track $index) {<span class="l">@for (p of l; track $index) {<span [class]="p[0]">{{ p[1] }}</span>}{{ '\\n' }}</span>}</code></pre></div>`,
  styles: `:host{display:block;margin:1.6rem 0 1.9rem}.c{border:1px solid var(--line);border-radius:var(--r);overflow:hidden}
    .bar{display:flex;justify-content:space-between;align-items:center;padding:.4rem .5rem .4rem 1rem;border-bottom:1px solid var(--line);font-size:.93rem;color:var(--ink-2)}
    button{border:0;background:none;padding:.35rem .6rem;border-radius:6px;color:var(--acc);font-weight:600}button:hover{background:var(--soft)}
    pre{margin:0;padding:1rem 0;overflow-x:auto;font:450 .92rem/1.7 var(--mono);counter-reset:n}
    pre code{background:none!important;padding:0!important;font:inherit!important;display:block;min-width:max-content}
    .l{display:block;padding:0 1.2rem 0 0;white-space:pre}.l::before{counter-increment:n;content:counter(n);display:inline-block;width:2.9rem;padding-right:1rem;text-align:right;color:var(--ink-2);opacity:.65;user-select:none}
    .k{color:var(--p1);font-weight:600}.s{color:var(--p3)}.n{color:var(--p2)}.c{color:var(--ink-2)}`,
})
export class Code {
  readonly code = input.required<string>();
  readonly title = input.required<string>();
  readonly lang = input<Lang>('txt');
  protected readonly msg = signal('Copiar');
  protected readonly lines = computed(() => this.code().split('\n').map(l => tokens(l, this.lang())));
  protected async copy() {
    try { await navigator.clipboard.writeText(this.code()); this.msg.set('Copiado'); } catch { this.msg.set('No se pudo copiar'); }
    setTimeout(() => this.msg.set('Copiar'), 1800);
  }
}
const RULES: Record<Lang, [string, RegExp][]> = {
  http: [['c', /^#.*/], ['k', /^(GET|POST|HTTP\/[\d.]+)\b/], ['k', /^[A-Z][\w-]+(?=:)/], ['n', /\b\d{3}\b(?= [A-Z])/]],
  json: [['k', /"[^"]*"(?=\s*:)/], ['s', /"[^"]*"/], ['n', /\b(\d[\d.]*|true|false|null)\b/]],
  html: [['c', /<!--.*?-->/], ['k', /<\/?[\w!]+|\/?>/], ['s', /"[^"]*"/]],
  consola: [['c', /#.*/], ['k', /^(C:\\>|\$)\s*[\w-]+/], ['n', /\b\d+(\.\d+)*(ms)?\b/]],
  txt: [['c', /#.*/]],
};
function tokens(line: string, lang: Lang): [string, string][] {
  const out: [string, string][] = [];
  let rest = line, start = true;
  while (rest) {
    let best: { i: number; t: string; c: string } | null = null;
    for (const [c, re] of RULES[lang]) {
      if (!start && re.source.startsWith('^')) continue;
      const m = re.exec(rest);
      if (m?.[0] && (!best || m.index < best.i)) best = { i: m.index, t: m[0], c };
    }
    if (!best) { out.push(['', rest]); break; }
    if (best.i) out.push(['', rest.slice(0, best.i)]);
    out.push([best.c, best.t]);
    rest = rest.slice(best.i + best.t.length);
    start = false;
  }
  return out;
}
