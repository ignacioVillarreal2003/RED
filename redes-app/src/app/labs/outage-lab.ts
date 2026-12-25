import { Component, computed, signal } from '@angular/core';

const S = ['DNS', 'Web', 'Correo', 'DHCP', 'SSH', 'FTP'];
const A: { n: string; u: number[]; why: Record<number, string> }[] = [
  { n: 'Abrir la ficha por su nombre', u: [0, 1], why: { 0: 'El nombre no se puede traducir', 1: 'Nadie entrega la página' } },
  { n: 'Abrir la ficha por su dirección IP', u: [1], why: { 1: 'Nadie entrega la página' } },
  { n: 'Enviar un correo', u: [0, 2], why: { 0: 'No se encuentra el servidor de correo', 2: 'El mensaje no se puede entregar' } },
  { n: 'Conectar una tableta nueva', u: [3], why: { 3: 'No recibe una dirección IP' } },
  { n: 'Administrar un servidor por su IP', u: [4], why: { 4: 'No acepta la sesión remota' } },
  { n: 'Descargar un archivo por su nombre', u: [0, 5], why: { 0: 'El nombre no se puede traducir', 5: 'Nadie entrega el archivo' } },
];
/** El centro de datos de la figura: qué deja de funcionar al apagar cada servicio. */
@Component({
  selector: 'lab-outage',
  template: `<div class="lab"><div class="row" role="group" aria-label="Servicios encendidos">@for (s of S; track s; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="on()[i]" (click)="flip(i)">{{ s }}{{ on()[i] ? '' : ' (apagado)' }}</button> }</div>
    <ul>@for (a of rows(); track a.n) { <li [class.no]="a.f"><span>{{ a.n }}</span><b>{{ a.f || 'Funciona' }}</b></li> }</ul>
    <p class="say" aria-live="polite"><strong [class.bad]="n()">{{ n() ? (n() === 1 ? 'Falla una tarea' : 'Fallan ' + n() + ' tareas') + '.' : 'Todo funciona.' }}</strong> {{ !on()[0] ? 'Sin DNS, los demás servidores están bien, pero no se los puede encontrar por su nombre. Compara las dos primeras filas.' : n() ? 'La red sigue en pie. Solo falta el programa que atiende ese pedido.' : 'Apaga un servicio para ver quién lo necesitaba.' }}</p></div>`,
  styles: `ul{list-style:none;padding:0!important;margin:1.1rem 0!important;display:grid;gap:.4rem}li{margin:0!important;padding:.6rem .9rem!important;border:2px solid var(--line);background:var(--bg);border-radius:10px;display:flex;flex-wrap:wrap;justify-content:space-between;gap:0 1rem}li::before{content:none!important}li b{color:var(--ok);font-size:.95rem}.no{border-color:var(--bad)}.no b,.say .bad{color:var(--bad)}`,
})
export class OutageLab {
  protected readonly S = S;
  protected readonly on = signal(S.map(() => true));
  protected flip(i: number) { this.on.update(a => a.map((v, j) => (j === i ? !v : v))); }
  protected readonly rows = computed(() => A.map(a => { const x = a.u.find(u => !this.on()[u]); return { n: a.n, f: x === undefined ? '' : a.why[x] }; }));
  protected readonly n = computed(() => this.rows().filter(r => r.f).length);
}
