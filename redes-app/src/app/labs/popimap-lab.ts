import { Component, computed, signal } from '@angular/core';

const M = ['Turno del lunes', 'Resultados listos', 'Reunión a las 10'];
/** Un buzón y dos dispositivos, con POP3 y con IMAP. */
@Component({
  selector: 'lab-popimap',
  template: `<div class="lab"><div class="row" role="group" aria-label="Protocolo"><button class="btn" type="button" [attr.aria-pressed]="!im()" (click)="start(false)">POP3</button><button class="btn" type="button" [attr.aria-pressed]="im()" (click)="start(true)">IMAP</button></div>
    <p class="q">¿Qué haces?</p><div class="row"><button class="btn" type="button" (click)="open(0)">Abrir el correo en la PC</button><button class="btn" type="button" (click)="open(1)">Abrir en el teléfono</button><button class="btn" type="button" [disabled]="!dev()[0].length" (click)="del()">Borrar uno en la PC</button><button class="btn" type="button" (click)="start(im())">Volver a empezar</button></div>
    <div class="b">@for (b of boxes(); track b.n) { <section><h4>{{ b.n }}</h4><ul>@for (m of b.m; track m) { <li>{{ m }}</li> } @empty { <li class="e">Vacío</li> }</ul></section> }</div>
    <p class="say" aria-live="polite"><strong>{{ say()[0] }}</strong> {{ say()[1] }}</p></div>`,
  styles: `.q{margin:1rem 0 .5rem!important;font-weight:600}.b{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.6rem;margin:1.1rem 0}section{background:var(--bg);border:2px solid var(--line);border-radius:12px;padding:.8rem;min-width:0;min-height:10rem}h4{margin:0 0 .5rem!important;font-size:1rem}ul{list-style:none;padding:0!important;margin:0!important;display:grid;gap:.3rem}li{margin:0!important;padding:.35rem .6rem!important;border-radius:6px;background:var(--tint);font-size:.9rem;line-height:1.35}li::before{content:none!important}.e{background:none;color:var(--ink-2);padding-left:0!important}@media(max-width:620px){.b{grid-template-columns:minmax(0,1fr)}section{min-height:0}}`,
})
export class PopimapLab {
  protected readonly im = signal(false);
  protected readonly srv = signal(M);
  protected readonly dev = signal<string[][]>([[], []]);
  protected readonly say = signal<[string, string]>(['Hay tres mensajes en el servidor.', 'Ábrelos primero en la PC y después en el teléfono.']);
  protected readonly boxes = computed(() => [{ n: 'Servidor', m: this.srv() }, { n: 'PC', m: this.dev()[0] }, { n: 'Teléfono', m: this.dev()[1] }]);
  protected start(im: boolean) { this.im.set(im); this.srv.set(M); this.dev.set([[], []]); this.say.set(['Hay tres mensajes en el servidor.', 'Ábrelos primero en la PC y después en el teléfono.']); }
  protected open(i: number) {
    const s = this.srv(), who = i ? 'El teléfono' : 'La PC';
    if (this.im()) { this.dev.update(d => d.map((x, j) => (j === i ? s : x))); this.say.set([`${who} muestra lo que hay en el servidor.`, s.length ? 'Los mensajes siguen allí para los demás dispositivos.' : 'El buzón está vacío.']); return; }
    if (!s.length) { this.say.set([`${who} no encuentra mensajes nuevos.`, 'Ya los descargó otro dispositivo, o este mismo, y el servidor no guardó una copia.']); return; }
    this.dev.update(d => d.map((x, j) => (j === i ? [...x, ...s] : x))); this.srv.set([]);
    this.say.set([`${who} descargó todo y el servidor quedó vacío.`, 'Si ese dispositivo se rompe, los mensajes se pierden con él.']);
  }
  protected del() {
    const m = this.dev()[0][0]; if (!m) return;
    if (this.im()) { this.srv.update(s => s.filter(x => x !== m)); this.dev.update(d => d.map(x => x.filter(y => y !== m))); this.say.set([`Se borró «${m}» en todas partes.`, 'La orden llega al servidor, y los demás dispositivos lo reflejan al sincronizar.']); }
    else { this.dev.update(d => [d[0].filter(x => x !== m), d[1]]); this.say.set([`Se borró «${m}» solo de la PC.`, 'Era la única copia, así que ya no existe en ningún lado.']); }
  }
}
