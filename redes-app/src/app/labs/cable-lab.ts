import { Component, signal } from '@angular/core';

/** Corte transversal de tres cables, con sus partes seleccionables. */
@Component({
  selector: 'lab-cable',
  template: `<div class="lab"><div class="row" role="tablist" aria-label="Tipo de cable">@for (c of C; track c.n) { <button class="btn" type="button" role="tab" [attr.aria-selected]="c === s()" [attr.aria-pressed]="c === s()" (click)="s.set(c); p.set(0)">{{ c.n }}</button> }</div>
    <div class="two"><svg viewBox="0 0 300 280" role="img" [attr.aria-label]="'Corte transversal: ' + s().n">
      @switch (s().k) {
        @case ('utp') { <circle class="j" [class.on]="p() === 0" cx="150" cy="140" r="120" /><circle class="v" cx="150" cy="140" r="106" />
          @for (q of pairs; track q.c) { <g [class.on]="p() === 1"><circle class="ring" [attr.cx]="q.x" [attr.cy]="q.y" r="38" /><circle [attr.cx]="q.x - 15" [attr.cy]="q.y" r="15" [style.fill]="q.c" /><circle [attr.cx]="q.x + 15" [attr.cy]="q.y" r="15" [style.fill]="'var(--bg)'" [style.stroke]="q.c" stroke-width="5" /></g><circle class="cu" [class.on]="p() === 2" [attr.cx]="q.x - 15" [attr.cy]="q.y" r="6" /><circle class="cu" [class.on]="p() === 2" [attr.cx]="q.x + 15" [attr.cy]="q.y" r="6" /> } }
        @case ('coax') { <circle class="j" [class.on]="p() === 0" cx="150" cy="140" r="120" /><circle class="mesh" [class.on]="p() === 1" cx="150" cy="140" r="97" /><circle class="di" [class.on]="p() === 2" cx="150" cy="140" r="84" /><circle class="cu" [class.on]="p() === 3" cx="150" cy="140" r="20" /> }
        @case ('fib') { <circle class="j" [class.on]="p() === 0" cx="150" cy="140" r="120" /><circle class="di" [class.on]="p() === 1" cx="150" cy="140" r="84" /><circle class="cl" [class.on]="p() === 2" cx="150" cy="140" r="52" /><circle class="co" [class.on]="p() === 3" cx="150" cy="140" r="20" /> }
      }</svg>
      <div class="ps">@for (x of s().p; track x[0]; let i = $index) { <button type="button" [attr.aria-expanded]="p() === i" (click)="p.set(i)"><b>{{ x[0] }}</b>@if (p() === i) { <span>{{ x[1] }}</span> }</button> }</div></div></div>`,
  styles: `.two{margin-top:1.1rem;align-items:center}svg{width:100%;max-width:300px;margin:auto}.j{fill:var(--ink-2)}.v{fill:var(--bg)}.ring{fill:var(--soft)}.cu{fill:#c8742e}.mesh{fill:none;stroke:#8d99a3;stroke-width:13;stroke-dasharray:6 3}.di{fill:var(--bg)}.cl{fill:#a9d3ec}.co{fill:#fff3b0;stroke:#d9a400;stroke-width:2}circle.on,.on .ring{stroke:var(--acc);stroke-width:5;stroke-dasharray:none}.mesh.on{stroke-width:13}
    .ps{display:grid}.ps button{border:0;border-bottom:1px solid var(--line);background:none;text-align:left;padding:.75rem 0;display:grid;line-height:1.45}.ps span{color:var(--ink-2);margin-top:.2rem}.ps [aria-expanded='true'] b{color:var(--acc)}`,
})
export class CableLab {
  protected readonly pairs = [{ x: 108, y: 98, c: 'var(--p1)' }, { x: 192, y: 98, c: 'var(--p2)' }, { x: 108, y: 182, c: 'var(--p3)' }, { x: 192, y: 182, c: 'var(--p4)' }];
  protected readonly C = [
    { n: 'Par trenzado (UTP)', k: 'utp', p: [['Cubierta', 'Plástico que protege los hilos. Al no llevar blindaje metálico, el cable es barato y flexible.'], ['Cuatro pares trenzados', 'Los dos hilos de cada par llevan la misma señal con polaridad opuesta. El ruido afecta por igual a los dos hilos y, al restarlos, el receptor lo cancela.'], ['Conductores de cobre', 'Ocho en total. Gigabit Ethernet usa los cuatro pares a la vez.']] },
    { n: 'Coaxial', k: 'coax', p: [['Cubierta exterior', 'Protege el cable de la humedad y los golpes.'], ['Blindaje', 'Malla o lámina conductora que rodea al núcleo y desvía la interferencia externa.'], ['Aislante', 'Mantiene una separación constante entre el núcleo y el blindaje.'], ['Alambre central', 'Lleva la señal. El mismo cable transporta a la vez televisión y datos en frecuencias distintas.']] },
    { n: 'Fibra óptica', k: 'fib', p: [['Cubierta', 'Protege la fibra, que por sí sola es muy delgada.'], ['Recubrimiento', 'Capa plástica que evita microfisuras al doblarla.'], ['Revestimiento', 'Vidrio con un índice de refracción algo menor. Gracias a él, la luz rebota hacia adentro y no se escapa.'], ['Núcleo', 'El camino de la luz. No transporta electricidad, así que la interferencia eléctrica no la afecta. El dibujo no está a escala.']] },
  ];
  protected readonly s = signal(this.C[0]);
  protected readonly p = signal(1);
}
