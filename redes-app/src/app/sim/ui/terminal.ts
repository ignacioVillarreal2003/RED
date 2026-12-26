import { Component, ElementRef, effect, input, signal, untracked, viewChild } from '@angular/core';
import type { Term } from '../engine/term';
import type { Session } from './session';

/** Pantalla de terminal: historial con flechas, Tab, ayuda con «?» y Ctrl+C. */
@Component({
  selector: 'sim-terminal',
  template: `<div class="scr" #scr (click)="focus($event)"><pre aria-live="polite">{{ text() }}<span class="p">{{ prompt() }}</span><input #inp type="text" [value]="line()" [class.h]="hide()" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Línea de comandos" [style.width.ch]="line().length + 2" (input)="line.set(inp.value)" (keydown)="key($event)"></pre></div>`,
  styles: `:host{display:block;height:100%;min-height:0}.scr{height:100%;overflow:auto;padding:.7rem .9rem 1rem;background:light-dark(#f7f9fa,#0a1015)}pre{margin:0;font:500 .86rem/1.5 var(--mono);white-space:pre-wrap;overflow-wrap:anywhere;color:var(--ink)}
    input{border:0;outline:0;background:none;padding:0;min-height:0;height:1.4em;font:inherit;color:inherit;border-radius:0;caret-color:var(--p3);min-width:2ch;max-width:100%;vertical-align:baseline;display:inline}input:focus-visible{outline:0}.h{-webkit-text-security:disc;color:transparent}@media(pointer:coarse){pre{font-size:16px}}`,
})
export class Terminal {
  readonly s = input.required<Session>();
  readonly term = input.required<Term>();
  protected readonly text = signal(''); protected readonly prompt = signal(''); protected readonly hide = signal(false);
  protected readonly line = signal('');
  private readonly inp = viewChild.required<ElementRef<HTMLInputElement>>('inp');
  private readonly scr = viewChild.required<ElementRef<HTMLElement>>('scr');
  private h = -1; private pend = false;
  constructor() {
    effect(onCleanup => { const t = this.term(); untracked(() => { this.h = -1; this.line.set(''); const f = () => { if (this.pend) return; this.pend = true; requestAnimationFrame(() => { this.pend = false; if (this.term() === t) this.sync(t); }); }; t.changed = f; this.sync(t); setTimeout(() => this.inp().nativeElement.focus({ preventScroll: true })); }); onCleanup(() => { t.changed = () => {}; }); });
  }
  private sync(t: Term) { this.text.set(t.buf); this.prompt.set(t.prompt); this.hide.set(t.hidden); setTimeout(() => { const e = this.scr().nativeElement; e.scrollTop = e.scrollHeight; }); }
  protected focus(e: Event) { if (!getSelection()?.toString()) this.inp().nativeElement.focus({ preventScroll: true }); void e; }
  protected key(e: KeyboardEvent) {
    const t = this.term() as Term & { opts?: (l: string) => { word: string; help: string }[]; complete?: (l: string) => string; help?: (l: string) => void }, l = this.inp().nativeElement.value;
    const set = (x: string) => { this.line.set(x); this.inp().nativeElement.value = x; };
    if (e.key === 'Enter') { e.preventDefault(); this.h = -1; if (!t.live) return; t.input(l); set(''); this.s().touch(); this.sync(t); }
    else if (e.ctrlKey && e.key.toLowerCase() === 'c' && !getSelection()?.toString()) { e.preventDefault(); t.interrupt(); set(''); }
    else if (e.ctrlKey && e.key.toLowerCase() === 'z') { e.preventDefault(); e.stopPropagation(); if ('mode' in t && t.live) { t.input('end'); set(''); this.s().touch(); this.sync(t); } }
    else if (e.key === 'Tab' && !e.shiftKey && l) { e.preventDefault(); if (t.complete) set(t.complete(l)); }
    else if (e.key === '?' && !t.hidden && t.help && t.live && !t.busy) { e.preventDefault(); t.write(t.prompt + l + '?\n'); t.help(l); this.sync(t); }
    else if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && t.history.length) { e.preventDefault(); const n = t.history.length; this.h = this.h < 0 ? (e.key === 'ArrowUp' ? n - 1 : -1) : this.h + (e.key === 'ArrowUp' ? -1 : 1); if (this.h >= n) this.h = -1; else if (this.h < -1) this.h = 0; set(this.h < 0 ? '' : t.history[this.h]); }
  }
}
