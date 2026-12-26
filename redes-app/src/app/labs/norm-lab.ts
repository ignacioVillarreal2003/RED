import { Component, computed, signal } from '@angular/core';
import { Anatomy, Part } from '../ui/anatomy';

interface N { n: string; p: [string, string, string]; med: string; dist: string; code: string; use: string }
const L: N[] = [
  { n: '10BASE-T', p: ['10', 'BASE', 'T'], med: '2 pares de cobre, Cat 3 o superior', dist: '100 m', code: 'Manchester', use: 'Equipos antiguos' },
  { n: '100BASE-TX', p: ['100', 'BASE', 'TX'], med: '2 pares de cobre, Cat 5 o superior', dist: '100 m', code: '4B/5B y tres niveles (MLT-3)', use: 'Impresoras, cámaras, equipos industriales' },
  { n: '1000BASE-T', p: ['1000', 'BASE', 'T'], med: '4 pares de cobre, Cat 5e o superior', dist: '100 m', code: 'Cinco niveles (PAM-5)', use: 'La mayoría de los puestos de trabajo' },
  { n: '10GBASE-T', p: ['10G', 'BASE', 'T'], med: '4 pares de cobre, Cat 6A', dist: '100 m', code: '16 niveles (PAM-16)', use: 'Servidores y puntos de acceso modernos' },
  { n: '1000BASE-SX', p: ['1000', 'BASE', 'SX'], med: '2 fibras multimodo, luz de 850 nm', dist: 'Hasta 550 m', code: '8B/10B', use: 'Entre pisos de un edificio' },
  { n: '1000BASE-LX', p: ['1000', 'BASE', 'LX'], med: '2 fibras monomodo, luz de 1310 nm', dist: '5 km', code: '8B/10B', use: 'Entre edificios' },
  { n: '10GBASE-SR', p: ['10G', 'BASE', 'SR'], med: '2 fibras multimodo, luz de 850 nm', dist: '300 m con OM3, 400 m con OM4', code: '64B/66B', use: 'Centros de datos y troncales cortos' },
  { n: '10GBASE-LR', p: ['10G', 'BASE', 'LR'], med: '2 fibras monomodo, luz de 1310 nm', dist: '10 km', code: '64B/66B', use: 'Entre edificios y en una ciudad' },
];
const END: Record<string, string> = {
  T: 'Par trenzado de cobre.', TX: 'La X señala una familia que usa un código por bloques, aquí 4B/5B. La T indica par trenzado.',
  SX: 'La S viene de onda corta: luz de 850 nm, para multimodo. La X indica un código por bloques, aquí 8B/10B.', LX: 'La L viene de onda larga: luz de 1310 nm, para monomodo. La X indica un código por bloques, aquí 8B/10B.',
  SR: 'Alcance corto. En la familia de 10 Gbps, la R señala el código 64B/66B.', LR: 'Alcance largo. En la familia de 10 Gbps, la R señala el código 64B/66B.',
};
/** Un nombre de estándar Ethernet, separado en partes. */
@Component({
  selector: 'lab-norm',
  imports: [Anatomy],
  template: `<div class="lab pb"><div class="row" role="group" aria-label="Estándar">@for (x of L; track x.n; let i = $index) { <button class="btn num" type="button" [attr.aria-pressed]="k() === i" (click)="k.set(i)">{{ x.n }}</button> }</div></div>
    <app-anatomy [parts]="parts()" label="Partes del nombre" />
    <dl><div><dt>Medio</dt><dd>{{ c().med }}</dd></div><div><dt>Distancia</dt><dd>{{ c().dist }}</dd></div><div><dt>Código</dt><dd>{{ c().code }}</dd></div><div><dt>Dónde se ve</dt><dd>{{ c().use }}</dd></div></dl>`,
  styles: `.pb{padding-bottom:0}dl{margin:0!important;padding:0 1.25rem 1.25rem;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:.9rem 1.6rem}dt{margin:0!important;font-weight:400!important;font-size:.93rem;color:var(--ink-2)}dd{margin:0!important;font-weight:600;line-height:1.4}`,
})
export class NormLab {
  protected readonly L = L;
  protected readonly k = signal(2);
  protected readonly c = computed(() => L[this.k()]);
  protected readonly parts = computed<Part[]>(() => {
    const [a, b, e] = this.c().p;
    return [{ t: a, n: 'Velocidad', d: a.endsWith('G') ? `${a.slice(0, -1)} gigabits por segundo.` : `${a} megabits por segundo${a === '1000' ? ', es decir, 1 Gbps' : ''}.` }, { t: b, n: 'Banda base', d: 'La señal ocupa todo el medio, sin repartirlo en canales como hace la televisión por cable.' }, { t: `-${e}`, n: 'Medio y familia', d: END[e] }];
  });
}
