import { Component, signal } from '@angular/core';

const R = [{ n: 'Dirección IP del servidor', v: '203.0.113.10', s: true }, { n: 'Nombre del sitio', v: 'www.hospital.example', s: true }, { n: 'Página', v: '/pacientes/ficha', s: false }, { n: 'Contraseña', v: 'girasol-ejemplo', s: false }, { n: 'Contenido', v: 'Resultado del análisis…', s: false }];
/** Qué ve quien observa el tráfico con HTTP y con HTTPS. */
@Component({
  selector: 'lab-https',
  template: `<div class="lab"><div class="row" role="group" aria-label="Protocolo"><button class="btn" type="button" [attr.aria-pressed]="!s()" (click)="s.set(false)">http, puerto 80</button><button class="btn" type="button" [attr.aria-pressed]="s()" (click)="s.set(true)">https, puerto 443</button></div>
    <dl>@for (r of R; track r.n) { <div [class.ok]="s() && !r.s"><dt>{{ r.n }}</dt><dd class="num">{{ s() && !r.s ? 'Cifrado' : r.v }}</dd></div> }</dl>
    <p class="say" aria-live="polite"><strong [class.bad]="!s()">{{ s() ? 'Sabe con quién hablas, no qué dices.' : 'Lo ve todo.' }}</strong> {{ s() ? 'La dirección tiene que estar a la vista para que los routers entreguen el paquete, y el nombre suele quedar expuesto al iniciar la conexión.' : 'También podría modificar la página antes de que te llegue.' }}</p></div>`,
  styles: `dl{display:grid;gap:.4rem;margin:1.1rem 0!important}dl div{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:.8rem;align-items:center;background:var(--bg);border:2px solid var(--line);border-radius:10px;padding:.55rem .9rem}dt{margin:0!important;font-weight:400!important}dd{margin:0!important;font-weight:650;overflow-wrap:anywhere;font-size:.95rem}.ok{border-color:var(--ok)}.ok dd{color:var(--ok)}.say .bad{color:var(--bad)}`,
})
export class HttpsLab { protected readonly R = R; protected readonly s = signal(false); }
