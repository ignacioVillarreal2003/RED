import { Component, computed, signal } from '@angular/core';

const N = [{ n: 'H2', ip: '192.168.1.6', m: '22-22-22' }, { n: 'H4', ip: '192.168.1.7', m: '44-44-44' }, { n: 'Router', ip: '192.168.1.1', m: 'bb-bb-bb' }];
interface Row { n: string; ip: string; m: string; left: number }
/** La tabla ARP con el paso del tiempo. */
@Component({
  selector: 'lab-cache',
  template: `<div class="lab"><div class="row" role="group" aria-label="Enviar datos">@for (x of N; track x.n; let i = $index) { <button class="btn" type="button" (click)="send(i)">Enviar {{ i === 2 ? 'al router' : 'a ' + x.n }}</button> }</div>
    <div class="row r2" role="group" aria-label="Otros sucesos"><button class="btn" type="button" (click)="wait()">Pasa un minuto</button><button class="btn" type="button" [disabled]="nu()" (click)="swap()">H4 cambia su tarjeta de red</button><button class="btn" type="button" [disabled]="!rows().length" (click)="clear()">Borrar la tabla</button></div>
    <div class="tw"><table><thead><tr><th>IPv4</th><th>MAC</th><th>Vence en</th></tr></thead><tbody>@for (r of rows(); track r.ip) { <tr [class.old]="stale(r)"><td class="num">{{ r.ip }}</td><td class="num">{{ r.m }}</td><td>{{ r.left }} min</td></tr> } @empty { <tr><td colspan="3">La tabla está vacía.</td></tr> }</tbody></table></div>
    <dl><div><dt>Envíos</dt><dd class="num">{{ s() }}</dd></div><div><dt>Preguntas a toda la red</dt><dd class="num">{{ q() }}</dd></div></dl>
    <p class="say" aria-live="polite"><strong [class.bad]="bad()">{{ msg()[0] }}</strong> {{ msg()[1] }}</p></div>`,
  styles: `.r2{margin-top:.6rem}th,td{min-width:0!important}.tw{margin:1rem 0}.old td{color:var(--bad)}dl{display:flex;flex-wrap:wrap;gap:.4rem 2.4rem;margin:0 0 .8rem!important}dt{margin:0!important;font-weight:400!important;font-size:.93rem;color:var(--ink-2)}dd{margin:0!important;font-size:1.25rem}.say .bad{color:var(--bad)}@media(max-width:480px){th,td{font-size:.86rem!important;padding-left:.15rem!important;padding-right:.15rem!important;overflow-wrap:normal}}@media(max-width:360px){th,td{font-size:.74rem!important;letter-spacing:-.03em}}`,
})
export class CacheLab {
  protected readonly N = N;
  protected readonly rows = signal<Row[]>([]);
  protected readonly s = signal(0);
  protected readonly q = signal(0);
  protected readonly nu = signal(false);
  protected readonly bad = signal(false);
  protected readonly msg = signal(['H1 acaba de encender.', 'Envía datos a un equipo dos veces y compara los contadores.']);
  private mac(i: number) { return i === 1 && this.nu() ? '77-77-77' : N[i].m; }
  protected stale(r: Row) { return r.n === 'H4' && r.m !== this.mac(1); }
  private tell(b: boolean, t: string, d: string) { this.bad.set(b); this.msg.set([t, d]); }
  protected send(i: number) {
    const x = N[i], r = this.rows().find(y => y.n === x.n);
    this.s.update(v => v + 1);
    if (r && this.stale(r)) return this.tell(true, 'Los datos se pierden.', `La tabla dice ${r.m}, pero esa tarjeta ya no existe. La entrada quedó vieja. Espera a que venza o borra la tabla.`);
    if (r) return this.tell(false, 'Sin preguntar.', `La MAC de ${x.n} estaba en la tabla. No hubo ninguna difusión.`);
    this.q.update(v => v + 1);
    this.rows.update(a => [...a, { n: x.n, ip: x.ip, m: this.mac(i), left: 3 }]);
    this.tell(false, 'Primero preguntó.', `Envió una difusión, ${i === 2 ? 'el router' : x.n} contestó y la respuesta quedó anotada.`);
  }
  protected wait() {
    const n = this.rows().length;
    this.rows.update(a => a.map(r => ({ ...r, left: r.left - 1 })).filter(r => r.left > 0));
    const g = n - this.rows().length;
    this.tell(false, 'Pasó un minuto.', g ? `${g === 1 ? 'Venció una entrada' : `Vencieron ${g} entradas`}. La próxima vez habrá que volver a preguntar.` : n ? 'Las entradas están un poco más cerca de vencer.' : 'No había nada anotado.');
  }
  protected swap() { this.nu.set(true); this.tell(false, 'H4 tiene otra MAC.', this.rows().some(r => r.n === 'H4') ? 'Su IP es la misma, pero H1 todavía tiene anotada la MAC anterior. Prueba a enviarle algo.' : 'H1 no tenía ninguna entrada suya, así que no lo afecta.'); }
  protected clear() { this.rows.set([]); this.tell(false, 'Tabla vacía.', 'No se pierde nada importante: se vuelve a llenar sola con cada envío.'); }
}
