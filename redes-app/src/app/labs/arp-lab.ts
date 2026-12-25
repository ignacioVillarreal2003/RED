import { Component, computed, signal } from '@angular/core';
import { Player } from '../ui/player';

const H = [{ n: 'H2', ip: '192.168.1.6', m: '22-22-22' }, { n: 'H3', ip: '192.168.1.8', m: '33-33-33' }, { n: 'H4', ip: '192.168.1.7', m: '44-44-44' }, { n: 'Router', ip: '192.168.1.1', m: 'bb-bb-bb' }];
const D = [{ n: 'A H4', ip: '192.168.1.7', q: '192.168.1.7' }, { n: 'A un equipo apagado', ip: '192.168.1.20', q: '192.168.1.20' }, { n: 'A otra red', ip: '210.100.5.5', q: '192.168.1.1' }];
interface Step { t: string; d: string; eth: string; body: string; say: string[]; tb: boolean }
/** El proceso ARP de H1, con cuatro finales posibles. */
@Component({
  selector: 'lab-arp',
  imports: [Player],
  template: `<div class="lab"><div class="row" role="group" aria-label="Destino del mensaje">@for (x of D; track x.n; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="d() === i" (click)="d.set(i); at.set(0)">{{ x.n }}, <span class="num">{{ x.ip }}</span></button> }</div>
    <label class="check"><input type="checkbox" [checked]="c() && d() !== 1" [disabled]="d() === 1" (change)="c.set(!c()); at.set(0)">La respuesta ya está en la tabla ARP</label>
    <ul>@for (h of H; track h.n; let i = $index) { <li [class.on]="cur().say[i] === 'Soy yo' || cur().say[i] === 'Recibe la trama'" [class.rd]="cur().say[i] === 'No soy yo' || cur().say[i] === '¿Seré yo?'"><b>{{ h.n }}</b><span class="num">{{ h.ip }}</span><em>{{ cur().say[i] }}</em></li> }</ul>
    <div class="two"><section><h4>En el cable</h4><p>{{ cur().body }}</p><p class="s">MAC de destino: <b class="num">{{ cur().eth }}</b></p></section><section><h4>Tabla ARP de H1</h4>@if (cur().tb) { <p class="num r">{{ D[d()].q }} → {{ mac() }}</p> } @else { <p class="s">Sin una entrada para {{ D[d()].q }}</p> }</section></div>
    <app-player [total]="steps().length" [(at)]="at" [delay]="3200" />
    <p class="say" aria-live="polite"><strong>{{ cur().t }}</strong> {{ cur().d }}</p></div>`,
  styles: `.check{margin-top:.9rem}ul{list-style:none;padding:0!important;margin:1rem 0!important;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.6rem}li{margin:0!important;padding:.7rem!important;border:2px solid var(--line);background:var(--bg);border-radius:12px;display:grid;line-height:1.4;align-content:start;min-height:6rem}li::before{content:none!important}li .num{font-size:.84rem;color:var(--ink-2)}em{font-style:normal;margin-top:.3rem;font-size:.94rem;font-weight:600}.on{border-color:var(--acc);background:var(--tint)}.on em{color:var(--acc)}.rd{border-color:var(--ink-2)}.two{padding:0;margin-bottom:1rem}section{background:var(--bg);border-radius:12px;padding:.8rem 1rem;min-width:0}h4{margin:0 0 .3rem!important;font-size:1.03rem}section p{margin:0!important}.s{color:var(--ink-2);font-size:.94rem}.r{color:var(--acc);font-weight:650;font-size:.98rem}@media(max-width:760px){.two{grid-template-columns:minmax(0,1fr)}ul{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:360px){li .num{font-size:.76rem;letter-spacing:-.03em}.r{font-size:.84rem}}`,
})
export class ArpLab {
  protected readonly H = H; protected readonly D = D;
  protected readonly d = signal(0);
  protected readonly c = signal(false);
  protected readonly at = signal(0);
  protected readonly mac = computed(() => H.find(h => h.ip === D[this.d()].q)?.m ?? '');
  protected readonly steps = computed<Step[]>(() => {
    const { ip, q } = D[this.d()], far = ip !== q, m = this.mac(), own = H.find(h => h.ip === q), none = ['', '', '', ''], F = 'FF-FF-FF-FF-FF-FF';
    const only = (t: string) => H.map(h => (h === own ? t : ''));
    const goal = far ? `${ip} está en otra red, así que H1 necesita la MAC de su puerta de enlace, ${q}.` : `${ip} está en su misma red, así que H1 necesita la MAC de ese equipo.`;
    const send: Step = { t: 'H1 envía los datos.', d: far ? `La trama va al router. El paquete que lleva adentro sigue dirigido a ${ip}.` : `La trama va directamente a ${own?.n}. El switch la entrega por un solo puerto.`, eth: m, body: `Un paquete para ${ip}`, say: only('Recibe la trama'), tb: true };
    if (this.c() && own) return [{ t: 'H1 consulta su tabla.', d: goal + ' Ya la tiene anotada: no hace falta preguntar.', eth: 'ninguna todavía', body: 'Nada', say: none, tb: true }, send];
    const ask: Step[] = [
      { t: 'H1 consulta su tabla.', d: goal + ' No la tiene anotada.', eth: 'ninguna todavía', body: 'Nada', say: none, tb: false },
      { t: 'Paso 1: pregunta a todos.', d: 'Como no sabe a quién dirigirse, usa la dirección de difusión. El switch copia la solicitud en todos los puertos.', eth: F, body: `«¿Quién tiene ${q}?»`, say: H.map(() => '¿Seré yo?'), tb: false },
    ];
    if (!own) return [...ask,
      { t: 'Paso 2: nadie coincide.', d: 'Todos comparan la dirección con la suya y ninguno contesta. ARP no tiene un mensaje para decir «no está».', eth: F, body: 'Silencio', say: H.map(() => 'No soy yo'), tb: false },
      { t: 'H1 se da por vencido.', d: 'Repite la pregunta algunas veces y luego informa que el host de destino es inaccesible. Los datos nunca salieron.', eth: F, body: 'La misma pregunta, otra vez', say: H.map(() => 'No soy yo'), tb: false }];
    return [...ask,
      { t: `Paso 2: ${own.n} se reconoce.`, d: `Los demás descartan la pregunta. ${own.n} contesta solo a H1, porque la solicitud incluía sus datos.`, eth: '11-11-11, la de H1', body: `«${q} soy yo. Mi MAC es ${m}»`, say: H.map(h => (h === own ? 'Soy yo' : 'No soy yo')), tb: false },
      { t: 'Paso 3: H1 toma nota.', d: 'Guarda la pareja en la tabla ARP. Para los próximos envíos no necesitará preguntar.', eth: 'ninguna', body: 'Nada', say: none, tb: true }, send];
  });
  protected readonly cur = computed(() => this.steps()[Math.min(this.at(), this.steps().length - 1)]);
}
