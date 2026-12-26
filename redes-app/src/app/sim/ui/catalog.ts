import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { Icon } from '../../ui/icons';
import { MODULES, courseOf, tone } from '../../data/curriculum';
import { LEVELS, Level, Practice } from '../labs/kit';
import { allLabs } from '../labs';
import { progress } from './session';

type State = 'all' | 'todo' | 'doing' | 'done';
/** Todas las prácticas, por módulo y nivel, con el avance de cada una. */
@Component({
  selector: 'app-catalog', imports: [RouterLink, Icon],
  template: `
    <header><h1>Laboratorios</h1><p>Prácticas para armar, configurar y reparar redes en un simulador. Cada una se comprueba sola: el sistema prueba tu red y te dice qué falta.</p>
      <div class="row"><a class="btn pri" routerLink="/laboratorio">Abrir el área libre</a>@if (last(); as l) { <a class="btn" [routerLink]="['/laboratorio', l.id]">Continuar: {{ l.title }}</a> }</div></header>
    <section class="sum" aria-label="Tu avance"><p><b>{{ done() }}</b> de {{ labs().length }} prácticas completadas</p><div class="bar" role="progressbar" aria-label="Prácticas completadas" [attr.aria-valuenow]="done()" aria-valuemin="0" [attr.aria-valuemax]="labs().length"><i [style.width.%]="labs().length ? 100 * done() / labs().length : 0"></i></div>
      @if (working().length) { <p class="mut">Estás trabajando: {{ working().join(', ') }}.</p> } @if (learned().length) { <p class="mut">Ya practicaste: {{ learned().join(', ') }}.</p> }</section>
    <div class="flt"><div class="seg" role="group" aria-label="Nivel"><button type="button" [attr.aria-pressed]="!level()" (click)="level.set('')">Todos los niveles</button>@for (l of LEVELS; track l.id) { <button type="button" [attr.aria-pressed]="level() === l.id" (click)="level.set(l.id)">{{ l.name }}</button> }</div>
      <div class="seg" role="group" aria-label="Estado">@for (x of STATES; track x[0]) { <button type="button" [attr.aria-pressed]="state() === x[0]" (click)="state.set(x[0])">{{ x[1] }}</button> }</div>
      @if (mod()) { <a routerLink="/laboratorios">Ver todos los módulos</a> }</div>
    @for (m of rows(); track m.m.n) {
      @if (m.first) { <p class="cur">{{ m.course.title }}</p> }
      <section class="mod" [attr.data-mod]="tone(m.m.n)"><h2><app-icon [name]="m.m.icon" [size]="34" /><span>{{ m.m.title }}</span><small>{{ m.ok }} de {{ m.total }}</small></h2>
        <ul>@for (p of m.l; track p.id) { <li [class.ok]="st(p) === 'done'"><p class="lv">{{ p.level }}, {{ p.min }} min</p><h3><a [routerLink]="['/laboratorio', p.id]">{{ p.title }}</a></h3><p>{{ p.goal }}</p><p class="sk">{{ p.skills.join(', ') }}</p><p class="es">{{ label(p) }}</p></li> }</ul></section>
    } @empty { @if (labs().length) { <p class="none">Ninguna práctica coincide con ese filtro.</p> } @else { <p class="none">Cargando las prácticas…</p> } }`,
  styles: `:host{display:block;max-width:1240px;margin:0 auto;padding:3rem 2.500rem 5rem}h1{font-size:clamp(2.200rem,4vw,3.200rem);margin:0 0 .7rem;letter-spacing:-.03em}header p{font-size:1.15rem;color:var(--ink-2);max-width:40rem;margin:0 0 1.2rem}a.btn{text-decoration:none;color:var(--ink);display:inline-flex;align-items:center}a.btn.pri{color:var(--bg)}
    .sum{margin:2rem 0 1.500rem}.sum p{margin:0 0 .4rem}.bar{height:8px;border-radius:4px;background:var(--line);overflow:hidden;margin-bottom:.7rem}.bar i{display:block;height:100%;background:var(--p3);transition:width .3s}.mut{color:var(--ink-2)}
    .flt{display:flex;flex-wrap:wrap;gap:.6rem 1rem;align-items:center;margin-bottom:2rem}.seg{display:flex;flex-wrap:wrap;border:1px solid var(--line);border-radius:9px;overflow:hidden}.seg button{border:0;background:none;padding:.45rem .85rem;min-height:40px}.seg button[aria-pressed=true]{background:var(--ink);color:var(--bg)}
    .mod{margin-bottom:2.600rem}h2{display:flex;align-items:center;gap:.7rem;font-size:1.450rem;margin:0 0 .8rem}h2 app-icon{color:var(--acc);flex:none}h2 small{font-size:.95rem;font-weight:500;color:var(--ink-2);margin-left:auto;letter-spacing:0;white-space:nowrap}
    ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:1rem}li{position:relative;background:var(--tint);border-radius:12px;padding:1.1rem 1.200rem;display:flex;flex-direction:column}li p{margin:0 0 .6rem;color:var(--ink-2);line-height:1.450;font-size:1rem}li .lv{font-size:.9rem;margin:0 0 .3rem}li .lv::first-letter{text-transform:uppercase}h3{margin:0 0 .400rem;font-size:1.180rem}h3 a{color:var(--ink);text-decoration:none}h3 a::after{content:'';position:absolute;inset:0;border-radius:12px}li:hover h3 a{color:var(--acc)}h3 a:focus-visible{outline:none}h3 a:focus-visible::after{outline:2px solid var(--acc);outline-offset:-3px}
    .cur{margin:4rem 0 .5rem;font-size:1.25rem;font-weight:650;color:var(--ink-2)}li .sk{font-size:.9rem}li .es{margin:auto 0 0;font-weight:600;font-size:.92rem;color:var(--acc)}li.ok .es{color:var(--ok)}@media(max-width:700px){:host{padding:2rem 1.100rem 4rem}}`,
})
export class Catalog {
  protected readonly LEVELS = LEVELS; protected readonly tone = tone; protected readonly STATES: [State, string][] = [['all', 'Todas'], ['todo', 'Sin empezar'], ['doing', 'En curso'], ['done', 'Completadas']];
  protected readonly labs = signal<Practice[]>([]); protected readonly level = signal<Level | ''>(''); protected readonly state = signal<State>('all');
  private readonly q = toSignal(inject(ActivatedRoute).queryParamMap);
  protected readonly mod = computed(() => +(this.q()?.get('modulo') ?? 0));
  constructor() { void allLabs().then(l => this.labs.set(l)); }
  protected st(p: Practice): State { const x = progress()[p.id]; return x?.done ? 'done' : x ? 'doing' : 'todo'; }
  protected label(p: Practice) { const x = progress()[p.id]; return x?.done ? 'Completada' : x ? `En curso, ${x.ok.filter(Boolean).length} de ${p.tasks.length} consignas` : 'Sin empezar'; }
  protected readonly done = computed(() => this.labs().filter(p => this.st(p) === 'done').length);
  private skills(s: State) { return [...new Set(this.labs().filter(p => this.st(p) === s).flatMap(p => p.skills))]; }
  protected readonly working = computed(() => this.skills('doing')); protected readonly learned = computed(() => this.skills('done'));
  protected readonly last = computed(() => { const a = progress(); return this.labs().filter(p => a[p.id] && !a[p.id].done).sort((x, y) => a[y.id].at - a[x.id].at)[0]; });
  protected readonly rows = computed(() => MODULES.filter(m => !this.mod() || m.n === this.mod()).map(m => { const all = this.labs().filter(p => p.mod === m.n); return { m, total: all.length, ok: all.filter(p => this.st(p) === 'done').length, l: all.filter(p => (!this.level() || p.level === this.level()) && (this.state() === 'all' || this.st(p) === this.state())) }; }).filter(r => r.l.length).map((r, i, all) => ({ ...r, course: courseOf(r.m.n), first: !i || courseOf(all[i - 1].m.n) !== courseOf(r.m.n) })));
}
