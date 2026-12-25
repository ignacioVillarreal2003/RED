import { Component, input } from '@angular/core';

/** Experimentos guiados: primero se predice, después se prueba y al final se abre la explicación. */
@Component({
  selector: 'app-tries',
  template: `<ol>@for (t of items(); track $index) { <li><details><summary>{{ t[0] }}</summary><p>{{ t[1] }}</p></details></li> }</ol>`,
  styles: `ol{list-style:none;margin:1rem 0 2rem;padding:0;counter-reset:t}li{counter-increment:t;margin:0;border-top:1px solid var(--line)}li:last-child{border-bottom:1px solid var(--line)}
    summary{cursor:pointer;padding:.85rem 2rem .85rem 2.2rem;position:relative;list-style:none;font-weight:600}summary::-webkit-details-marker{display:none}summary::before{content:counter(t);position:absolute;left:.3rem;color:var(--acc);font-family:var(--mono)}
    summary::after{content:'';position:absolute;right:.6rem;top:1.35rem;width:.5rem;height:.5rem;border-right:2px solid var(--ink-2);border-bottom:2px solid var(--ink-2);transform:rotate(45deg)}details[open] summary::after{transform:rotate(225deg);top:1.6rem}
    p{margin:0;padding:0 2rem 1.1rem 2.2rem;color:var(--ink-2)}`,
})
export class Tries { readonly items = input.required<[string, string][]>(); }
