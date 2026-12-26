import { Component, computed, signal } from '@angular/core';

type Kind = 'utp' | 'stp' | 'coax';
interface Layer { id: string; n: string; d: string }
const L: Record<Kind, { n: string; say: string; l: Layer[]; r: [string, string][] }> = {
  utp: { n: 'UTP', say: '', l: [
    { id: 'out', n: 'Cubierta exterior', d: 'Plástico flexible. Protege los hilos de daños físicos menores, y nada más: no detiene la interferencia.' },
    { id: 'pair', n: 'Pares trenzados', d: 'Cuatro pares, cada uno con un trenzado de distinta longitud. Son la única defensa del cable contra el ruido.' },
    { id: 'ins', n: 'Aislamiento de color', d: 'Separa eléctricamente los hilos entre sí e identifica cada par: azul, naranja, verde y marrón.' }],
    r: [['Interferencia externa', 'Solo el trenzado'], ['Diafonía entre pares', 'Trenzados distintos'], ['Conector', 'RJ-45'], ['Costo e instalación', 'El más barato y simple']] },
  stp: { n: 'STP', say: '', l: [
    { id: 'out', n: 'Cubierta exterior', d: 'Como en UTP, protege de golpes y roces. El cable queda más grueso y más rígido.' },
    { id: 'braid', n: 'Malla general', d: 'Un blindaje trenzado o de lámina que rodea a los cuatro pares. Debe conectarse a tierra: si queda suelta, funciona como una antena.' },
    { id: 'foil', n: 'Lámina de cada par', d: 'Una hoja de aluminio alrededor de cada par. Impide que un par moleste a su vecino.' },
    { id: 'pair', n: 'Pares trenzados', d: 'Los mismos cuatro pares de siempre. El blindaje se suma al trenzado, no lo reemplaza.' }],
    r: [['Interferencia externa', 'Malla y trenzado'], ['Diafonía entre pares', 'Lámina por par'], ['Conector', 'RJ-45 blindado'], ['Costo e instalación', 'Más caro, exige conexión a tierra']] },
  coax: { n: 'Coaxial', say: '', l: [
    { id: 'out', n: 'Cubierta exterior', d: 'Revestimiento contra daños físicos menores. Para exteriores lleva además protección contra el agua y el sol.' },
    { id: 'braid', n: 'Malla de cobre', d: 'Hace dos trabajos: es el segundo hilo del circuito y es el blindaje del conductor interno.' },
    { id: 'die', n: 'Aislante plástico', d: 'Mantiene el conductor exactamente en el centro. Una curva cerrada lo deforma y parte de la señal rebota.' },
    { id: 'core', n: 'Conductor de cobre', d: 'Por aquí viaja la señal. Comparte el eje con la malla: de ahí el nombre coaxial.' }],
    r: [['Interferencia externa', 'Malla completa'], ['Diafonía entre pares', 'No hay otros pares'], ['Conector', 'F, N o BNC'], ['Costo e instalación', 'Rígido, un solo canal físico']] },
};
const P = [[-46, -46, 'var(--p1)'], [46, -46, 'var(--p2)'], [-46, 46, 'var(--p3)'], [46, 46, 'var(--p4)']] as const;
/** Corte transversal de los tres cables de cobre. */
@Component({
  selector: 'lab-cross-cut',
  template: `<div class="lab"><div class="row" role="group" aria-label="Tipo de cable">@for (k of keys; track k) { <button class="btn" type="button" [attr.aria-pressed]="kind() === k" (click)="set(k)">{{ L[k].n }}</button> }</div>
    <div class="g"><svg viewBox="-130 -130 260 260" role="img" [attr.aria-label]="'Corte de un cable ' + L[kind()].n">
      <circle class="out" [class.on]="on('out')" r="122" (click)="sel.set('out')" />
      @if (kind() === 'coax') {
        <circle class="braid" [class.on]="on('braid')" r="98" (click)="sel.set('braid')" /><circle class="die" [class.on]="on('die')" r="80" (click)="sel.set('die')" /><circle class="cu" [class.on]="on('core')" r="19" (click)="sel.set('core')" />
      } @else {
        @if (kind() === 'stp') { <circle class="braid" [class.on]="on('braid')" r="112" (click)="sel.set('braid')" /> }
        <circle class="air" [attr.r]="kind() === 'stp' ? 100 : 108" />
        @for (p of P; track $index; let i = $index) { <g [attr.transform]="'translate(' + p[0] * .95 + ' ' + p[1] * .95 + ') rotate(' + (i * 40 + 20) + ')'">
          @if (kind() === 'stp') { <ellipse class="foil" [class.on]="on('foil')" rx="45" ry="28" (click)="sel.set('foil')" /> }
          <g class="pr" [class.on]="on('pair')" (click)="sel.set('pair')">@for (s of [-1, 1]; track s) { <circle [class.on]="on('ins')" [attr.cx]="s * 19" r="18" [style.fill]="p[2]" (click)="ins($event)" />@if (s > 0) { <circle class="st" [attr.cx]="19" r="13.500" /> }<circle class="cu" [attr.cx]="s * 19" r="8" /> }</g></g> }
      }</svg>
      <ol>@for (l of L[kind()].l; track l.id) { <li><button type="button" [attr.aria-pressed]="sel() === l.id" (click)="sel.set(l.id)">{{ l.n }}</button></li> }</ol></div>
    <p class="say" aria-live="polite"><strong>{{ cur().n }}.</strong> {{ cur().d }}</p>
    <dl>@for (r of L[kind()].r; track r[0]) { <div><dt>{{ r[0] }}</dt><dd>{{ r[1] }}</dd></div> }</dl></div>`,
  styles: `.g{display:grid;grid-template-columns:minmax(0,300px) minmax(0,1fr);gap:1.6rem;align-items:center;margin-top:1rem}svg{width:100%;height:auto}svg circle,svg ellipse{cursor:pointer;transition:stroke-width .15s}.out{fill:color-mix(in oklab,var(--ink-2) 55%,var(--bg))}.braid{fill:#b98a5a;stroke:#7d5a36;stroke-width:3;stroke-dasharray:5 4}.die{fill:light-dark(#fbfcfd,#d5dde3)}.air{fill:var(--bg);pointer-events:none}.foil{fill:#c3ccd3;stroke:#7f8b95;stroke-width:2}.cu{fill:#c8742e}.pr .cu,.st{pointer-events:none}.st{fill:none;stroke:#fff;stroke-width:4;stroke-dasharray:9 8}
    svg .on{stroke:var(--ink);stroke-width:5;stroke-dasharray:none}.pr.on>circle:not(.cu,.st){stroke:var(--ink);stroke-width:4}ol{list-style:none;padding:0!important;margin:0!important;display:grid;gap:.45rem;justify-items:start}li{margin:0!important;padding:0!important}li button{border:1px solid var(--line);background:var(--bg);border-radius:8px;min-height:42px;padding:.4rem .9rem}li button:hover{border-color:var(--acc)}[aria-pressed='true']{background:var(--acc)!important;color:var(--bg);border-color:var(--acc)!important;font-weight:600}
    dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,170px),1fr));gap:.8rem 1.4rem;margin:1rem 0 0!important}dt{margin:0!important;font-weight:400!important;font-size:.93rem;color:var(--ink-2)}dd{margin:0!important;font-weight:600;line-height:1.35}@media(max-width:680px){.g{grid-template-columns:minmax(0,1fr);justify-items:center}svg{max-width:270px}}`,
})
export class CrossCutLab {
  protected readonly L = L;
  protected readonly P = P;
  protected readonly keys = Object.keys(L) as Kind[];
  protected readonly kind = signal<Kind>('utp');
  protected readonly sel = signal('pair');
  protected readonly cur = computed(() => L[this.kind()].l.find(l => l.id === this.sel()) ?? L[this.kind()].l[0]);
  protected on(id: string) { return this.cur().id === id; }
  protected set(k: Kind) { this.kind.set(k); this.sel.set(L[k].l[1].id); }
  protected ins(e: Event) { if (this.kind() !== 'utp') return; e.stopPropagation(); this.sel.set('ins'); }
}
