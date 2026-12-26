import { Component, computed, signal } from '@angular/core';

/** Conexiones de un router Cisco 4321. */
export const PORTS = [
  { n: 'Consola RJ-45', x: 'para administrar de cerca, con el cable de consola' }, { n: 'Consola USB', x: 'para administrar de cerca, con un cable USB mini-B' }, { n: 'GE 0/0/0, por SFP', x: 'para una red que llega por fibra' }, { n: 'GE 0/0/1', x: 'para una red de cobre' },
  { n: 'Puerto de gestión', x: 'para una red dedicada a administrar' }, { n: 'Auxiliar', x: 'para un módem telefónico' }, { n: 'USB', x: 'para copiar archivos' }, { n: 'Ranura NIM', x: 'para agregar un módulo con otro tipo de conexión' },
];
export const JOBS: { q: string; a: number[]; x: string }[] = [
  { q: 'El router es nuevo. Hay que darle su primera dirección.', a: [0, 1], x: 'Todavía no tiene red, así que solo sirve la consola. Cualquiera de las dos: abren la misma sesión.' },
  { q: 'El proveedor entrega Internet por una fibra.', a: [2], x: 'Con el módulo SFP adecuado. Al usarlo, el RJ-45 de la misma interfaz deja de estar disponible: son dos conectores para un solo puerto.' },
  { q: 'Falta conectar el switch de la oficina, por cobre.', a: [3], x: 'La 0/0/0 ya está ocupada por la fibra. Queda la 0/0/1.' },
  { q: 'La sucursal necesita además un enlace serial y un respaldo por red móvil.', a: [7], x: 'Se agrega un módulo para cada cosa. El 4321 tiene dos ranuras.' },
  { q: 'Los administradores quieren entrar por SSH aunque la red de usuarios falle.', a: [4], x: 'Está separado del resto: no reenvía tráfico de usuarios.' },
  { q: 'Hay que copiar una imagen nueva del sistema desde una memoria.', a: [6], x: 'Aparece como un disco más, junto a la flash.' },
  { q: 'Un sitio remoto conserva una línea telefónica para emergencias.', a: [5], x: 'Es raro hoy. Con un módem permite entrar sin usar la red de datos.' },
];
/** Elegir la conexión adecuada en un router. */
@Component({
  selector: 'lab-router-port',
  template: `<div class="lab"><p class="q" aria-live="polite"><b class="num">{{ i() + 1 }} de {{ JOBS.length }}</b> {{ JOBS[i()].q }}</p>
    <div class="g" role="group" aria-label="Conexión">@for (m of PORTS; track m.n; let k = $index) { <button type="button" [attr.aria-pressed]="p() === k" [class.ok]="done() && p() === k" [class.no]="!done() && p() === k" (click)="p.set(k)">{{ m.n }}</button> }</div>
    <p class="say" aria-live="polite">@if (done()) { <strong class="ok">Correcto.</strong> {{ JOBS[i()].x }} } @else if (p() >= 0) { <strong class="bad">Esa no.</strong> Es {{ PORTS[p()].x }}. } @else { Elige dónde conectarías el cable. }</p>
    <button class="btn" [class.pri]="done()" type="button" (click)="next()">{{ i() === JOBS.length - 1 ? 'Volver a empezar' : 'Siguiente tarea' }}</button></div>`,
  styles: `.q{font-weight:600;line-height:1.45;min-height:4.5rem}.q b{display:block;color:var(--acc);font-size:.93rem}.g{display:grid;grid-template-columns:repeat(4,1fr);gap:.5rem;margin-top:.8rem}.g button{font:600 1rem var(--sans);color:inherit;text-align:left;padding:.75rem .85rem;border:2px solid var(--line);border-radius:10px;background:var(--bg);cursor:pointer;min-height:44px}.g button:hover{border-color:var(--acc)}.g button.ok{border-color:var(--ok);color:inherit}.g button.no{border-color:var(--bad);color:inherit}.say{min-height:6rem}.say .ok{color:var(--ok)}.say .bad{color:var(--bad)}@media(max-width:680px){.g{grid-template-columns:1fr 1fr}}`,
})
export class RouterPortLab {
  protected readonly PORTS = PORTS; protected readonly JOBS = JOBS;
  protected readonly i = signal(0); protected readonly p = signal(-1);
  protected readonly done = computed(() => JOBS[this.i()].a.includes(this.p()));
  protected next() { this.i.update(i => (i + 1) % JOBS.length); this.p.set(-1); }
}
