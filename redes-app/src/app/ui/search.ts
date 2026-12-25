import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { findLesson, tone } from '../data/curriculum';
import { GLOSSARY } from '../data/glossary';

interface Section { s: string; id: string; h: string; t: string }
interface Hit { kind: string; title: string; text: string; path: string; fragment?: string; mod: number; score: number }
const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Buscador de texto completo sobre las páginas y el glosario. */
@Component({
  selector: 'app-search',
  template: `
    <dialog #dlg aria-label="Buscar en el sitio" (click)="outside($event)">
      <input #box type="text" role="combobox" aria-expanded="true" aria-controls="hits" [attr.aria-activedescendant]="hits().length ? 'hit-' + at() : null" autocomplete="off" spellcheck="false"
        placeholder="Buscar un concepto, por ejemplo latencia" aria-label="Buscar" [value]="q()" (input)="q.set(box.value); at.set(0)" (keydown)="keys($event)">
      <ul id="hits" role="listbox" aria-label="Resultados">
        @for (h of hits(); track h.path + h.fragment + h.title; let i = $index) {
          <li role="option" [id]="'hit-' + i" [attr.aria-selected]="i === at()" [attr.data-mod]="tone(h.mod)" (click)="go(h)" (mousemove)="at.set(i)">
            <span class="k">{{ h.kind }}</span><strong>{{ h.title }}</strong><span class="x">{{ h.text }}</span>
          </li>
        }
      </ul>
      @if (failed()) { <p>No se pudo cargar el índice. Se muestran solo los términos del glosario.</p> }
      @else if (q().trim().length > 1 && !hits().length) { <p>Nada coincide con «{{ q() }}». Prueba con una palabra más corta o revisa el glosario.</p> }
      @else if (!hits().length) { <p>Escribe al menos dos letras. Usa las flechas para moverte y Enter para abrir.</p> }
    </dialog>`,
  styles: `
    dialog{width:min(760px,calc(100vw - 24px));margin:10vh auto auto;padding:0;border:1px solid var(--line);border-radius:14px;background:var(--bg);color:var(--ink);box-shadow:0 24px 60px rgb(10 18 26/.28);overflow:hidden}
    dialog::backdrop{background:rgb(10 18 26/.5)}
    input[type='text']{border:0;border-bottom:1px solid var(--line);border-radius:0;font-size:1.3rem;padding:1.3rem 1.4rem;outline:none}
    ul{list-style:none;margin:0;padding:.5rem;max-height:56vh;overflow:auto}
    li{padding:.6rem .8rem;border-radius:8px;cursor:pointer;line-height:1.4}li[aria-selected='true']{background:var(--tint)}
    .k{float:right;font-size:.85rem;color:var(--acc);margin-left:1rem}strong{display:block}.x{color:var(--ink-2);font-size:.93rem;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
    p{margin:0;padding:1.1rem 1.25rem;color:var(--ink-2)}`,
})
export class Search {
  private readonly router = inject(Router);
  private readonly dlg = viewChild.required<ElementRef<HTMLDialogElement>>('dlg');
  private readonly sections = signal<Section[]>([]);
  protected readonly tone = tone;
  protected readonly q = signal('');
  protected readonly at = signal(0);
  protected readonly failed = signal(false);
  protected readonly hits = computed<Hit[]>(() => {
    const words = norm(this.q()).split(/\s+/).filter(w => w.length > 1);
    if (!words.length) return [];
    const score = (title: string, body: string) => {
      const a = norm(title), b = norm(body);
      let n = 0;
      for (const w of words) {
        const s = (a.startsWith(w) ? 12 : a.includes(w) ? 8 : 0) + (b.includes(w) ? 1 : 0);
        if (!s) return 0;
        n += s;
      }
      return n;
    };
    const out: Hit[] = [];
    for (const g of GLOSSARY) {
      const s = score(`${g.term} ${g.alt}`, g.def);
      if (s) out.push({ kind: 'Glosario', title: g.term, text: g.def, path: '/glosario', fragment: termId(g.term), mod: Number(g.dir.slice(7, 9)), score: s + 1 });
    }
    for (const x of this.sections()) {
      const l = findLesson(x.s), s = score(`${x.h} ${l.title}`, x.t);
      if (!s) continue;
      const i = Math.max(0, norm(x.t).indexOf(words[0]) - 40);
      out.push({ kind: l.title, title: x.h, text: (i ? '…' : '') + x.t.slice(i, i + 170), path: l.path, fragment: x.id, mod: l.module.n, score: s });
    }
    return out.sort((a, b) => b.score - a.score).slice(0, 14);
  });

  async show() {
    this.dlg().nativeElement.showModal();
    if (this.sections().length) return;
    try {
      this.sections.set(await (await fetch('search-index.json')).json());
      this.failed.set(false);
    } catch { this.failed.set(true); }
  }
  protected keys(e: KeyboardEvent) {
    const n = this.hits().length;
    if (!n) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      this.at.set((this.at() + (e.key === 'ArrowDown' ? 1 : n - 1)) % n);
      document.getElementById('hit-' + this.at())?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') this.go(this.hits()[this.at()]);
  }
  protected go(h: Hit) { this.dlg().nativeElement.close(); this.router.navigate([h.path], { fragment: h.fragment }); }
  protected outside(e: Event) { if (e.target === this.dlg().nativeElement) this.dlg().nativeElement.close(); }
}
export const termId = (t: string) => 't-' + norm(t).replace(/[^a-z0-9]+/g, '-');
