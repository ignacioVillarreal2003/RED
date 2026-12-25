import { Component, computed, signal } from '@angular/core';

/** El router y las tres PC de la demostración del curso. */
@Component({
  selector: 'lab-service',
  template: `<div class="lab"><div class="two"><section><h4>Router</h4><p>Dirección LAN <b class="num">172.16.0.1</b></p>
      <label class="check"><input type="checkbox" [checked]="on()" (change)="on.set(!on())">Servidor DHCP habilitado</label>
      <label class="field"><span>Primera dirección del rango <output>172.16.0.{{ a() }}</output></span><input type="range" min="2" max="250" [value]="a()" [disabled]="!on()" (input)="a.set(+$any($event.target).value)"></label>
      <label class="field"><span>Cantidad máxima de usuarios <output>{{ n() }}</output></span><input type="range" min="1" max="50" [value]="n()" [disabled]="!on()" (input)="n.set(+$any($event.target).value)"></label>
      <p class="g">{{ on() ? 'Reparte de 172.16.0.' + a() + ' a 172.16.0.' + end() : 'No reparte direcciones' }}</p>
      <label class="check"><input type="checkbox" [checked]="pr()" (change)="pr.set(!pr())">Hay una impresora con 172.16.0.101 escrita a mano</label></section>
    <section><h4>Computadoras</h4>@for (p of pcs(); track p.n; let i = $index) { <div class="pc"><b>{{ p.n }}</b><label class="check"><input type="checkbox" [checked]="d()[i]" (change)="flip(i)">DHCP</label><span class="num" [class.bad]="p.e">{{ p.ip }}</span><small>{{ p.s }}</small></div> }</section></div>
    <p class="say" aria-live="polite"><strong [class]="r()[0] ? 'ok' : 'bad'">{{ r()[1] }}</strong> {{ r()[2] }}</p></div>`,
  styles: `.two{padding:0}section{background:var(--bg);border-radius:12px;padding:1rem;display:grid;gap:.7rem;align-content:start;min-width:0}h4{margin:0!important;font-size:1.05rem}.g{color:var(--ink-2);line-height:1.4}.pc{display:grid;grid-template-columns:1fr auto;gap:0 .8rem;align-items:center;border-top:1px solid var(--line);padding-top:.5rem}.pc small{color:var(--ink-2);font-size:.88rem}.pc>span,.pc small{grid-column:1/-1}.bad,.say .bad{color:var(--bad)}.say .ok{color:var(--ok)}`,
})
export class ServiceLab {
  protected readonly on = signal(true);
  protected readonly a = signal(100);
  protected readonly n = signal(50);
  protected readonly pr = signal(false);
  protected readonly d = signal([false, false, false]);
  protected flip(i: number) { this.d.update(d => d.map((v, j) => (j === i ? !v : v))); }
  protected readonly end = computed(() => Math.min(254, this.a() + this.n() - 1));
  protected readonly pcs = computed(() => {
    let k = this.a();
    return this.d().map((dh, i) => {
      const n = 'PC' + i;
      if (!dh) return { n, ip: 'Sin dirección', s: 'Está en modo estático y nadie escribió los datos', e: true };
      if (!this.on() || k > this.end()) return { n, ip: `169.254.${[81, 12, 203][i]}.${[7, 140, 66][i]}`, s: this.on() ? 'Pidió una dirección y ya no quedaban' : 'Pidió una dirección y nadie contestó', e: true };
      const x = k++, c = this.pr() && x === 101;
      return { n, ip: '172.16.0.' + x, s: c ? 'Repetida: choca con la impresora' : 'Puerta de enlace 172.16.0.1', e: c };
    });
  });
  protected readonly r = computed<[boolean, string, string]>(() => {
    const p = this.pcs(), dh = this.d().filter(Boolean).length, good = p.filter(x => !x.e).map(x => x.n);
    if (!dh) return [false, 'Las tres están sin configurar.', 'Activa DHCP en cada computadora, como en el video.'];
    if (p.some(x => x.s.startsWith('Repetida'))) return [false, 'Dos equipos con la misma dirección.', 'La impresora está dentro del rango. Mueve el rango para que quede afuera, o crea una reserva. Algunos servidores prueban la dirección antes de ofrecerla, pero no conviene depender de eso.'];
    if (!this.on()) return [false, 'Nadie reparte.', 'Con el servicio apagado, los equipos se asignan direcciones 169.254, que no llevan a Internet.'];
    if (p.some(x => x.ip.startsWith('169'))) return [false, 'El rango es corto.', `Solo hay lugar para ${this.end() - this.a() + 1}. Aumenta la cantidad de usuarios o empieza el rango más abajo.`];
    if (dh < 3) return [false, `${good.join(' y ')} ya ${good.length > 1 ? 'tienen' : 'tiene'} dirección.`, 'Falta activar DHCP en las demás.'];
    return [true, 'Las tres se comunican.', `Desde PC0, un ping a ${p[1].ip} y otro a ${p[2].ip} reciben respuesta.`];
  });
}
