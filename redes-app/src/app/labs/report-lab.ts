import { Component, computed, signal } from '@angular/core';

const D: { n: string; t: string; q: string }[] = [
  { n: 'Síntoma exacto', t: 'Las cámaras de Abuja no aparecen en el visor. Los demás equipos funcionan.', q: '¿Qué es lo que no funciona, exactamente?' },
  { n: 'Alcance', t: 'Afecta a las seis cámaras, todas en el mismo switch.', q: '¿Cuántos equipos están afectados?' },
  { n: 'Cuándo empezó', t: 'Desde hoy a las 7:40, sin interrupciones.', q: '¿Desde cuándo pasa?' },
  { n: 'Equipo y versión', t: 'Switch S9, con su modelo, número de serie y versión del sistema.', q: '¿Qué equipo es? ¿Me dicta el número de serie?' },
  { n: 'Qué se probó', t: 'Los puertos no entregan PoE. Una cámara funciona con su propio alimentador.', q: '¿Qué pruebas hicieron?' },
  { n: 'Qué cambió', t: 'Anoche se actualizó el sistema del switch.', q: '¿Hubo algún cambio reciente?' },
];
/** Armar un reporte y ver qué preguntas evita. */
@Component({
  selector: 'lab-report',
  template: `<div class="lab two"><div><h4>¿Qué incluyes?</h4>@for (x of D; track x.n; let i = $index) { <label class="check"><input type="checkbox" [checked]="s().includes(i)" (change)="flip(i)">{{ x.n }}</label> }</div>
    <div><h4>Lo que recibe el soporte</h4><p class="r">@if (s().length) { @for (i of sorted(); track i) { {{ D[i].t }}&ngsp; } } @else { «Las cámaras no andan. Urgente». }</p></div></div>
    <p class="say" aria-live="polite">@if (miss().length) { <strong>Te van a preguntar:</strong>&ngsp;@for (x of miss(); track x.n) { {{ x.q }}&ngsp; } } @else { <strong>No falta nada.</strong>&ngsp;Quien lo lee ya sospecha de la actualización, y puede derivarlo al nivel adecuado sin llamarte. }</p>`,
  styles: `h4{margin:0 0 .5rem!important}.r{background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:.9rem 1rem;min-height:15rem;margin:0!important}.say{min-height:8rem;margin-top:1rem!important}`,
})
export class ReportLab {
  protected readonly D = D; protected readonly s = signal<number[]>([0]);
  protected readonly sorted = computed(() => [...this.s()].sort());
  protected readonly miss = computed(() => D.filter((_, i) => !this.s().includes(i)));
  protected flip(i: number) { this.s.update(s => (s.includes(i) ? s.filter(x => x !== i) : [...s, i])); }
}
