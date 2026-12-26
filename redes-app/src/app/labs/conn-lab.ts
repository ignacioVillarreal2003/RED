import { Component, computed, signal } from '@angular/core';

const C = [
  { n: 'ST', t: 'Punta directa', d: 'Redondo, con un cuerpo metálico que se empuja y se gira. Fue uno de los primeros. Se ve en instalaciones multimodo antiguas.', f: '2.5 mm', l: 'Giro de bayoneta' },
  { n: 'SC', t: 'Suscriptor', d: 'Cuadrado, del tamaño de un dedo. Entra con un empujón y sale con un tirón. Muy usado en paneles, en equipos de proveedores y en la fibra que llega a las casas.', f: '2.5 mm', l: 'Empujar y tirar' },
  { n: 'LC', t: 'Simple', d: 'La mitad de grande que el SC, con una pestaña como la del RJ-45. Es el que usan casi todos los módulos SFP.', f: '1.25 mm', l: 'Pestaña' },
  { n: 'LC dúplex', t: 'Doble', d: 'Dos LC unidos: una fibra para enviar y otra para recibir. Se conectan y se sueltan juntos, así es más difícil invertirlos.', f: '1.25 mm, dos', l: 'Pestaña' },
];
/** Los cuatro conectores, dibujados a la misma escala. */
@Component({
  selector: 'lab-conn',
  template: `<div class="lab"><div class="g" role="group" aria-label="Conectores">@for (c of C; track c.n; let i = $index) { <button type="button" [attr.aria-pressed]="k() === i" (click)="k.set(i)">
      <svg viewBox="0 0 150 150" aria-hidden="true">@switch (i) {
        @case (0) { <rect class="b" x="58" y="96" width="34" height="50" rx="8" /><rect class="m" x="42" y="52" width="66" height="48" rx="8" /><path class="s" d="M50 62v28M62 62v28M75 62v28M88 62v28M100 62v28" /><rect class="m" x="56" y="36" width="38" height="18" rx="3" /><rect class="f" x="67" y="8" width="16" height="30" rx="4" /> }
        @case (1) { <rect class="b" x="60" y="104" width="30" height="42" rx="7" /><rect class="c" x="36" y="34" width="78" height="74" rx="6" /><path class="s" d="M50 50h50M50 94h50" /><rect class="f" x="67" y="10" width="16" height="26" rx="4" /> }
        @case (2) { <rect class="b" x="66" y="102" width="18" height="44" rx="6" /><rect class="c" x="54" y="46" width="42" height="58" rx="5" /><path class="p" d="M62 100V60q0-14 13-14" /><rect class="f" x="70" y="24" width="10" height="24" rx="3" /> }
        @default { <g>@for (x of [-25, 25]; track x) { <g [attr.transform]="'translate(' + x + ' 0)'"><rect class="b" x="66" y="102" width="18" height="44" rx="6" /><rect class="c" x="54" y="46" width="42" height="58" rx="5" /><path class="p" d="M62 100V60q0-14 13-14" /><rect class="f" x="70" y="24" width="10" height="24" rx="3" /></g> }<rect class="c" x="62" y="74" width="26" height="20" /></g> }
      }</svg><b>{{ c.n }}</b><span>{{ c.t }}</span></button> }</div>
    <p class="say" aria-live="polite"><strong>{{ cur().n }}.</strong> {{ cur().d }}</p><dl><div><dt>Diámetro de la punta</dt><dd>{{ cur().f }}</dd></div><div><dt>Cómo se traba</dt><dd>{{ cur().l }}</dd></div></dl></div>`,
  styles: `.g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.6rem}button{border:1px solid var(--line);background:var(--bg);border-radius:12px;padding:.8rem .5rem;display:grid;justify-items:center;line-height:1.3}button:hover{border-color:var(--acc)}[aria-pressed='true']{border-color:var(--acc);box-shadow:0 0 0 2px var(--acc)}span{color:var(--ink-2);font-size:.93rem}svg{width:100%;max-width:140px;height:auto}
    .b{fill:var(--ink-2)}.c{fill:var(--p1);stroke:var(--bg);stroke-width:1.5}.m{fill:#a9b4bd;stroke:#6d7a85}.f{fill:#f4efe2;stroke:#8d8672;stroke-width:1.5}.s{stroke:#6d7a85;stroke-width:3;fill:none}.p{fill:none;stroke:var(--bg);stroke-width:5;stroke-linecap:round}dl{display:flex;flex-wrap:wrap;gap:.6rem 2.4rem;margin:.8rem 0 0!important}dt{margin:0!important;font-weight:400!important;font-size:.93rem;color:var(--ink-2)}dd{margin:0!important;font-weight:600}@media(max-width:680px){.g{grid-template-columns:1fr 1fr}}`,
})
export class ConnLab {
  protected readonly C = C;
  protected readonly k = signal(3);
  protected readonly cur = computed(() => C[this.k()]);
}
