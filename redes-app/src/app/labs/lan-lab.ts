import { Component, computed, signal } from '@angular/core';

const C = ['Correcta', 'Sin puerta de enlace', 'Dirección de otra red'];
/** Tres redes y un router: qué falta para que todas se comuniquen. */
@Component({
  selector: 'lab-lan',
  template: `<div class="lab"><div class="g">@for (i of [0, 1, 2]; track i) { <section><h4>Red 192.168.{{ i + 1 }}.0</h4><label class="field"><span>Configuración de PC{{ i + 1 }}</span><select (change)="put(i, +$any($event.target).value)">@for (c of C; track c; let k = $index) { <option [value]="k" [selected]="v()[i] === k">{{ c }}</option> }</select></label><p class="num" [class.bad]="v()[i] === 2">IP 192.168.{{ v()[i] === 2 ? 7 : i + 1 }}.10</p><p class="num" [class.bad]="v()[i] === 1">Salida {{ v()[i] === 1 ? 'vacía' : '192.168.' + (v()[i] === 2 ? 7 : i + 1) + '.1' }}</p><label class="check"><input type="checkbox" [checked]="u()[i]" (change)="flip(i)">Interfaz del router activa</label></section> }</div>
    <table class="mx"><caption>¿Quién puede hablar con quién?</caption><thead><tr><th></th><th>Sus vecinos</th><th>PC1</th><th>PC2</th><th>PC3</th></tr></thead><tbody>@for (a of [0, 1, 2]; track a) { <tr><th>PC{{ a + 1 }}</th><td [class]="v()[a] === 2 ? 'bad' : 'ok'">{{ v()[a] === 2 ? 'No' : 'Sí' }}</td>@for (b of [0, 1, 2]; track b) { <td [class]="a === b ? '' : can(a, b) ? 'ok' : 'bad'">{{ a === b ? '·' : can(a, b) ? 'Sí' : 'No' }}</td> }</tr> }</tbody></table>
    <p class="say" aria-live="polite"><strong [class]="msg()[0] ? 'ok' : 'bad'">{{ msg()[1] }}</strong> {{ msg()[2] }}</p></div>`,
  styles: `.g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.7rem}section{background:var(--bg);border-radius:12px;padding:.9rem;min-width:0;display:grid;gap:.4rem;align-content:start}h4{margin:0!important;font-size:1rem}section p{margin:0!important;font-size:.88rem}select{width:100%;min-width:0}section .check{font-size:.93rem;align-items:flex-start}.mx{width:100%;border-collapse:collapse;margin:1.2rem 0 1rem;table-layout:fixed}caption{text-align:left;font-weight:600;padding-bottom:.4rem}.mx th,.mx td{min-width:0!important;padding:.45rem .2rem!important;text-align:center;font-size:.95rem;border-bottom:1px solid var(--line)}.mx td{font-weight:650}.ok{color:var(--ok)}.bad{color:var(--bad)}@media(max-width:720px){.g{grid-template-columns:minmax(0,1fr)}}@media(max-width:400px){.mx th,.mx td{font-size:.82rem}}`,
})
export class LanLab {
  protected readonly C = C;
  protected readonly v = signal([0, 1, 0]);
  protected readonly u = signal([true, true, false]);
  protected put(i: number, k: number) { this.v.update(a => a.map((x, j) => (j === i ? k : x))); }
  protected flip(i: number) { this.u.update(a => a.map((x, j) => (j === i ? !x : x))); }
  private good(i: number) { return this.v()[i] === 0 && this.u()[i]; }
  protected can(a: number, b: number) { return this.good(a) && this.good(b); }
  protected readonly msg = computed<[boolean, string, string]>(() => {
    const v = this.v(), u = this.u(), i = [0, 1, 2].find(x => !this.good(x));
    if (i === undefined) return [true, 'LAN completamente conectada.', 'Cada PC tiene una dirección de su red, la puerta de enlace que le corresponde y una interfaz activa del otro lado.'];
    const p = `PC${i + 1}`;
    if (v[i] === 2) return [false, `${p} tiene una dirección de otra red.`, 'No se entiende ni con sus vecinos, aunque el cable esté bien.'];
    if (v[i] === 1) return [false, `${p} no tiene salida.`, 'Habla con sus vecinos. No puede enviar a otras redes, y tampoco responder a lo que llega de ellas.'];
    return [false, `La interfaz de la red 192.168.${i + 1}.0 está apagada.`, u.filter(x => !x).length > 1 ? 'Hay más de una. Sin su interfaz, una red queda aislada de las demás.' : `${p} está bien configurada, pero no hay router del otro lado. En un router Cisco, las interfaces vienen desactivadas.`];
  });
}
