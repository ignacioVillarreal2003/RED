import { Component, computed, signal } from '@angular/core';

const S = [{ n: 'Servidor web', p: 80, c: 'El navegador', o: 5305 }, { n: 'Servidor FTP', p: 21, c: 'El cliente FTP', o: 5307 }, { n: 'Servidor de correo', p: 25, c: 'El programa de correo', o: 5310 }];
/** Un servidor con varios servicios: cada uno escucha en su puerto. */
@Component({
  selector: 'lab-listen',
  template: `<div class="lab"><div class="b"><section><h4>Computadora <span class="num">192.168.1.5</span></h4>@for (s of S; track s.p; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="k() === i" (click)="k.set(i)">{{ s.c }} envía una solicitud</button> }</section>
      <section><h4>Servidor <span class="num">192.168.1.7</span></h4>@for (s of S; track s.p; let i = $index) { <label class="check" [class.hit]="k() === i && on()[i]"><input type="checkbox" [checked]="on()[i]" (change)="flip(i)">{{ s.n }}<b class="num">{{ s.p }}</b></label> }</section></div>
    <dl><div><dt>Solicitud →</dt><dd>Origen <b class="num">{{ c().o }}</b></dd><dd>Destino <b class="num a">{{ c().p }}</b></dd></div><div><dt>← Respuesta</dt>@if (ok()) { <dd>Origen <b class="num a">{{ c().p }}</b></dd><dd>Destino <b class="num">{{ c().o }}</b></dd> } @else { <dd class="bad">Conexión rechazada</dd> }</div></dl>
    <p class="say" aria-live="polite"><strong [class]="ok() ? 'ok' : 'bad'">{{ ok() ? 'La atiende el ' + c().n.toLowerCase().replace('servidor ftp', 'servidor FTP') + '.' : 'Nadie escucha en el puerto ' + c().p + '.' }}</strong> {{ ok() ? 'El puerto ' + c().p + ' indica qué servicio debe responder. El ' + c().o + ' indica a qué programa de la computadora entregar la respuesta.' : 'El servidor está encendido y conectado, pero ese servicio no funciona. Los demás no se ven afectados.' }}</p></div>`,
  styles: `.b{display:grid;grid-template-columns:1fr 1fr;gap:.8rem}section{background:var(--bg);border-radius:12px;padding:1rem;display:grid;gap:.6rem;align-content:start;min-width:0}h4{margin:0!important;font-size:1rem}h4 span{font-weight:400;color:var(--ink-2);font-size:.86rem;display:block}.btn{text-align:left}.check b{margin-left:auto}.check{border:2px solid transparent;border-radius:8px;padding:.3rem .5rem}.hit{border-color:var(--acc);background:var(--tint)}dl{display:grid;grid-template-columns:1fr 1fr;gap:.8rem;margin:1rem 0!important}dl div{border:2px solid var(--line);border-radius:10px;padding:.7rem .9rem;display:flex;flex-wrap:wrap;gap:.1rem 1.2rem}dt{margin:0!important;width:100%;font-size:.98rem}dd{margin:0!important}.a{color:var(--acc)}dd.bad,.say .bad{color:var(--bad)}.say .ok{color:var(--ok)}@media(max-width:680px){.b,dl{grid-template-columns:minmax(0,1fr)}}`,
})
export class ListenLab {
  protected readonly S = S;
  protected readonly k = signal(0);
  protected readonly on = signal([true, true, false]);
  protected flip(i: number) { this.on.update(a => a.map((v, j) => (j === i ? !v : v))); }
  protected readonly c = computed(() => S[this.k()]);
  protected readonly ok = computed(() => this.on()[this.k()]);
}
