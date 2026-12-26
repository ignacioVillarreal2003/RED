import { Component, computed, signal } from '@angular/core';

export const SPOTS = ['Nada, todo funciona', 'Un firewall en el camino', 'El firewall del servidor', 'El programa está detenido', 'El servidor está apagado'];
export interface Fil { at: number; rej: boolean; icmp: boolean }
/** Lo que se observa desde el cliente: ping, prueba del puerto y significado. */
export function observe(s: Fil): { ping: boolean; port: 'abre' | 'rechaza' | 'espera'; x: string } {
  const f = s.at === 1 || s.at === 2;
  if (!s.at) return { ping: true, port: 'abre', x: 'Si la página no abre igual, el problema es de la aplicación: un error propio, un certificado o la cuenta del usuario.' };
  if (s.at === 4) return { ping: false, port: 'espera', x: 'Nadie contesta nada. Desde lejos, un equipo apagado y uno que descarta todo se ven iguales. Prueba desde otro equipo de su misma red, y mira si aparece en la tabla ARP.' };
  if (s.at === 3) return { ping: true, port: 'rechaza', x: 'El sistema del servidor contesta que en ese puerto no hay nadie. La red está bien: hay que iniciar el programa.' };
  return { ping: !s.icmp, port: s.rej ? 'rechaza' : 'espera', x: s.icmp && !s.rej ? 'El servidor parece apagado, y no lo está. Antes de creerlo, pregunta si alguien más lo usa ahora mismo.' : s.rej ? `El filtro contesta con un rechazo. Se parece a un programa detenido: ${f && s.at === 1 ? 'los contadores de la lista de acceso' : 'el registro del firewall'} lo confirma.` : 'Una espera larga, sin respuesta, suele ser un filtro que descarta en silencio.' };
}
const P = { abre: 'Conecta enseguida', rechaza: 'Conexión rechazada, al instante', espera: 'Sin respuesta, tras una larga espera' };
/** Lo que delata a un filtro, a un programa detenido y a un equipo apagado. */
@Component({
  selector: 'lab-filter-chain',
  template: `<div class="lab"><div class="row" role="group" aria-label="Qué lo impide">@for (n of SPOTS; track n; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="s().at === i" (click)="put({ at: i })">{{ n }}</button> }</div>
    <div class="c"><label class="check"><input type="checkbox" [disabled]="!f()" [checked]="s().rej" (change)="put({ rej: !s().rej })">El filtro avisa que rechaza</label><label class="check"><input type="checkbox" [disabled]="!f()" [checked]="s().icmp" (change)="put({ icmp: !s().icmp })">También filtra el ping</label></div>
    <dl><div><dt>ping al servidor</dt><dd [class]="o().ping ? 'ok' : 'bad'">{{ o().ping ? 'Responde' : 'Tiempo de espera agotado' }}</dd></div><div><dt>Conexión al puerto 443</dt><dd [class]="o().port === 'abre' ? 'ok' : 'bad'">{{ P[o().port] }}</dd></div></dl>
    <p class="say" aria-live="polite">{{ o().x }}</p></div>`,
  styles: `.c{display:flex;flex-wrap:wrap;gap:0 1.6rem;margin:.8rem 0}dl{display:grid;grid-template-columns:1fr 1fr;gap:.8rem;margin:0!important}dl div{border:1px solid var(--line);border-radius:12px;background:var(--bg);padding:.8rem 1rem}dt{font-size:.93rem;color:var(--ink-2);font-weight:400}dd{margin:0!important;font-weight:650}.ok{color:var(--ok)}.bad{color:var(--bad)}.say{min-height:6rem;margin-top:1rem!important}@media(max-width:600px){dl{grid-template-columns:1fr}}`,
})
export class FilterChainLab {
  protected readonly SPOTS = SPOTS; protected readonly P = P; protected readonly s = signal<Fil>({ at: 1, rej: false, icmp: false });
  protected readonly f = computed(() => this.s().at === 1 || this.s().at === 2); protected readonly o = computed(() => observe(this.s()));
  protected put(v: Partial<Fil>) { this.s.update(s => ({ ...s, ...v })); }
}
