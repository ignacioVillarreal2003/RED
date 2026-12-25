import { Component, computed, signal } from '@angular/core';

interface Net { n: string; p: string; e: string }
const C: { n: string; t: string; pro: string; con: string; nets: Net[] }[] = [
  { n: 'Por ubicación', t: 'Una subred en cada piso.', pro: 'Los cables ya están ordenados así, y con ver la dirección sabes a qué piso ir.', con: 'En un mismo piso conviven personas con permisos muy distintos.', nets: [['Primer piso', 'G0/0'], ['Segundo piso', 'G0/1'], ['Tercer piso', 'G0/2'], ['Cuarto piso', 'G0/3'], ['Quinto piso', 'G0/4']].map(([n, p]) => ({ n, p, e: 'Todo lo que hay en ese piso' })) },
  { n: 'Por grupo', t: 'Una subred para cada área.', pro: 'Los permisos se escriben una vez por grupo: Estudiantes no entra a Contabilidad.', con: 'Las personas de un área pueden estar en varios pisos. Hace falta que los switches separen las redes con VLAN.', nets: [['Administración', 'G0/0', 'Directivos y secretaría'], ['Estudiantes', 'G0/1', 'Aulas y biblioteca'], ['Recursos Humanos', 'G0/3', 'Legajos del personal'], ['Contabilidad', 'G0/2', 'Pagos y facturas']].map(([n, p, e]) => ({ n, p, e })) },
  { n: 'Por tipo de dispositivo', t: 'Una subred para cada clase de equipo.', pro: 'Las impresoras y los servidores quedan protegidos con reglas propias, porque rara vez necesitan lo mismo que una PC.', con: 'Casi todo el tráfico cruza el router: imprimir ya es ir a otra red.', nets: [['Hosts', 'G0/0', 'PC y portátiles'], ['Impresoras', 'G0/1', 'Todas las del edificio'], ['Servidores', 'G0/2', 'Archivos, correo y sistemas']].map(([n, p, e]) => ({ n, p, e })) },
];
/** Tres maneras de dividir la misma organización. */
@Component({
  selector: 'lab-plan',
  template: `<div class="lab"><div class="row" role="group" aria-label="Criterio">@for (c of C; track c.n; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="k() === i" (click)="k.set(i)">{{ c.n }}</button> }</div>
    <div class="r"><b>R1</b><span>Conectado a Internet</span></div>
    <ul [class.fl]="k() === 0">@for (s of c().nets; track s.n; let i = $index) { <li><small class="num">{{ s.p }}</small><b>{{ s.n }}</b><span class="num">10.0.{{ i + 1 }}.0/24</span><em>{{ s.e }}</em></li> }</ul>
    <p class="say" aria-live="polite"><strong>{{ c().t }}</strong> {{ c().pro }} <strong>Lo difícil:</strong> {{ c().con }}</p></div>`,
  styles: `.r{border:2px solid var(--ink-2);background:var(--bg);border-radius:10px;padding:.6rem 1rem;margin-top:1.1rem;display:flex;gap:.8rem;align-items:baseline}.r span,em,small{color:var(--ink-2);font-size:.92rem;font-style:normal}ul{list-style:none;padding:0!important;margin:0 0 1.1rem!important;display:grid;grid-template-columns:repeat(auto-fit,minmax(9rem,1fr));gap:.6rem;align-content:start}li{margin:0!important;border-left:4px solid var(--p1);background:var(--bg);border-radius:0 0 10px 0;padding:.9rem .8rem .8rem!important;display:grid;line-height:1.4;align-content:start}li::before{content:none!important}li:nth-child(2){border-color:var(--p2)}li:nth-child(3){border-color:var(--p3)}li:nth-child(4){border-color:var(--p4)}li:nth-child(5){border-color:var(--ink-2)}ul.fl{grid-template-columns:1fr;gap:4px;margin-top:4px!important}.fl li{grid-template-columns:3.2rem 1fr auto;gap:.2rem 1rem;padding:.55rem .9rem!important}.fl em{display:none}.fl li:nth-child(1){order:5}.fl li:nth-child(2){order:4}.fl li:nth-child(3){order:3}.fl li:nth-child(4){order:2}.fl li:nth-child(5){order:1}@media(max-width:680px){ul:not(.fl){grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:360px){ul{grid-template-columns:1fr}}@media(max-width:420px){ul{grid-template-columns:1fr!important}.fl li{grid-template-columns:2.6rem 1fr;gap:0 .6rem}.fl .num:not(small){grid-column:2}}`,
})
export class PlanLab {
  protected readonly C = C;
  protected readonly k = signal(0);
  protected readonly c = computed(() => C[this.k()]);
}
