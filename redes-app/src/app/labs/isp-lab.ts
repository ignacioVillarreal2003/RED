import { Component, computed, signal } from '@angular/core';

/** Traduce las condiciones de un lugar en opciones de conexión. */
@Component({
  selector: 'lab-isp',
  template: `<div class="lab two"><div class="c">@for (c of conds; track c; let i = $index) { <label class="check"><input type="checkbox" [checked]="v()[i]" (change)="flip(i)">{{ c }}</label> }
      <label class="field"><span>Distancia a la oficina central <output>{{ km().toFixed(1) }} km</output></span><input type="range" min="0.2" max="7" step="0.1" [value]="km()" (input)="km.set(+$any($event.target).value)"></label></div>
    <div aria-live="polite">@for (o of opts(); track o.n; let i = $index) { <div class="o"><strong>{{ i === 0 ? 'Primera opción: ' : '' }}{{ o.n }}</strong><p>{{ o.w }}</p></div> } @empty { <p>Con estas condiciones no hay ninguna conexión disponible. Marca al menos una.</p> }</div></div>`,
  styles: `.c{display:grid;gap:.35rem;align-content:start}.field{margin-top:.8rem}.o{padding:.7rem 0;border-bottom:1px solid var(--line)}.o:first-child{padding-top:0}.o:first-child strong{color:var(--acc);font-size:1.12rem}.o p{color:var(--ink-2);line-height:1.45}`,
})
export class IspLab {
  protected readonly conds = ['Hay fibra óptica en la calle', 'Hay red de TV por cable', 'Hay línea telefónica', 'Hay buena cobertura celular', 'El cielo está despejado de obstáculos'];
  protected readonly v = signal([false, true, true, true, true]);
  protected readonly km = signal(3);
  protected flip(i: number) { this.v.update(a => a.map((x, k) => (k === i ? !x : x))); }
  protected readonly opts = computed(() => {
    const [f, c, t, m, s] = this.v(), far = this.km() > 4.5, out: { n: string; w: string }[] = [];
    if (f) out.push({ n: 'Fibra óptica', w: 'Mayor ancho de banda y sin la pérdida por distancia del cobre.' });
    if (c) out.push({ n: 'Cable', w: 'Siempre activa y rápida. La capacidad se reparte con los vecinos del mismo tramo.' });
    if (t && !far) out.push({ n: 'DSL', w: this.km() < 1.5 ? 'La central está cerca, así que la línea puede dar buena velocidad.' : 'Funciona, pero la distancia ya reduce la velocidad.' });
    if (m) out.push({ n: 'Red celular', w: 'No necesita instalación. Conviene revisar el límite de datos del plan.' });
    if (s) out.push({ n: 'Satélite', w: 'Llega casi a cualquier lugar. Los equipos cuestan más y la latencia puede ser alta.' });
    if (t && far) out.push({ n: 'DSL', w: 'A esta distancia puede ser muy lenta o no estar disponible.' });
    if (t) out.push({ n: 'Dial-up', w: 'Último recurso: ancho de banda muy bajo y ocupa la línea telefónica.' });
    return out;
  });
}
