import { Component, computed, signal } from '@angular/core';

const P = [{ n: 'Hospital', ip: '10.1.4.87', gw: '10.1.4.1', r: 'A2-4C-91-07-3E-58' }, { n: 'Casa', ip: '192.168.0.23', gw: '192.168.0.1', r: '5E-D0-16-B8-42-0F' }, { n: 'Cafetería', ip: '192.168.1.140', gw: '192.168.1.1', r: 'C6-39-7A-E5-11-94' }], MAC = '00-00-5E-00-53-2A';
/** El teléfono de Kishori en tres redes Wi-Fi: qué dirección cambia y cuál no. */
@Component({
  selector: 'lab-phone',
  template: `<div class="lab"><div class="row" role="group" aria-label="Lugar">@for (p of P; track p.n; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="k() === i" (click)="go(i)">{{ p.n }}</button> }</div>
    <label class="check"><input type="checkbox" [checked]="rnd()" (change)="rnd.set(!rnd())">El teléfono usa una MAC aleatoria en cada red</label>
    <dl><div><dt>Dirección IP</dt><dd class="num ip">{{ P[k()].ip }}</dd><small>La asigna la red de este lugar</small></div><div><dt>Dirección MAC que ve la red</dt><dd class="num" [class.ip]="rnd()">{{ mac(k()) }}</dd><small>{{ rnd() ? 'La inventó el teléfono para esta red' : 'La de fábrica' }}</small></div></dl>
    <div class="tw"><table><thead><tr><th>Red visitada</th><th>MAC que quedó registrada</th></tr></thead><tbody>@for (i of seen(); track i) { <tr><td>{{ P[i].n }}</td><td class="num">{{ mac(i) }}</td></tr> }</tbody></table></div>
    <p class="say" aria-live="polite"><strong>{{ rnd() ? 'Cada red ve un equipo distinto.' : 'La IP cambia y la MAC no.' }}</strong> {{ rnd() ? 'Si dos lugares compararan sus registros, no sabrían que es el mismo teléfono. Dentro de una misma red, la dirección se mantiene y todo funciona igual.' : 'Es lo que notó Kishori: la IP depende del lugar y la MAC, del aparato. También significa que dos redes podrían reconocer el mismo teléfono.' }}</p></div>`,
  styles: `.check{margin-top:.9rem}dl{display:grid;grid-template-columns:1fr 1fr;gap:.7rem;margin:1rem 0!important}dl div{background:var(--bg);border-radius:10px;padding:.8rem 1rem;min-width:0}dt{margin:0!important;font-weight:400!important;font-size:.93rem;color:var(--ink-2)}dd{margin:0!important;font-size:1.12rem;font-weight:650}dd.ip{color:var(--acc)}small{color:var(--ink-2);font-size:.88rem}.tw{margin:0 0 1rem}@media(max-width:560px){dl{grid-template-columns:minmax(0,1fr)}}@media(max-width:360px){td{font-size:.85rem}}`,
})
export class PhoneLab {
  protected readonly P = P;
  protected readonly k = signal(0);
  protected readonly rnd = signal(false);
  protected readonly seen = signal([0]);
  protected go(i: number) { this.k.set(i); this.seen.update(s => (s.includes(i) ? s : [...s, i])); }
  protected mac(i: number) { return this.rnd() ? P[i].r : MAC; }
}
