import { Component, computed, signal } from '@angular/core';

const W = ['La', 'mascarilla', 'se', 'cambia', 'al', 'salir', 'de', 'cada', 'habitación', 'y', 'se', 'descarta'], A = ['4', '0', '7', '1', '9', '2', '5', '8', '3', '6', '0', '4'];
/** Las mismas pérdidas con TCP y con UDP, en una llamada y en una transferencia. */
@Component({
  selector: 'lab-voice',
  template: `<div class="lab"><div class="row" role="group" aria-label="Qué se envía"><button class="btn" type="button" [attr.aria-pressed]="!bank()" (click)="bank.set(false)">Una videollamada</button><button class="btn" type="button" [attr.aria-pressed]="bank()" (click)="bank.set(true)">Un número de cuenta</button></div>
    <div class="row r2" role="group" aria-label="Protocolo"><button class="btn" type="button" [attr.aria-pressed]="!tcp()" (click)="tcp.set(false)">UDP</button><button class="btn" type="button" [attr.aria-pressed]="tcp()" (click)="tcp.set(true)">TCP</button></div>
    <p class="q">En el camino</p><div class="g" role="group" aria-label="Partes enviadas">@for (w of src(); track $index; let i = $index) { <button type="button" [class.x]="lost()[i]" [attr.aria-pressed]="lost()[i]" [attr.aria-label]="'Perder la parte ' + (i + 1) + ': ' + w" (click)="flip(i)">{{ w }}</button> }</div>
    <p class="q">Lo que recibe el programa</p><div class="g out">@for (w of src(); track $index; let i = $index) { @if (tcp() && first(i)) { <em>pausa</em> }<span [class.gap]="lost()[i] && !tcp()" [class.re]="lost()[i] && tcp()">{{ lost()[i] && !tcp() ? '—' : w }}</span> }</div>
    <dl><div><dt>Partes que faltan</dt><dd class="num" [class.bad]="!tcp() && n()">{{ tcp() ? 0 : n() }}</dd></div><div><dt>Pausas para esperar</dt><dd class="num" [class.bad]="tcp() && !bank() && stops()">{{ tcp() ? stops() : 0 }}</dd></div></dl>
    <p class="say" aria-live="polite"><strong [class]="msg()[0] ? 'ok' : 'bad'">{{ msg()[1] }}</strong> {{ msg()[2] }}</p></div>`,
  styles: `.r2{margin-top:.6rem}.q{margin:1rem 0 .5rem!important;font-weight:600}.g{display:flex;flex-wrap:wrap;gap:.4rem;align-items:center}.g button{border:2px solid var(--acc);background:var(--bg);border-radius:8px;padding:.4rem .7rem;min-height:44px;min-width:40px}.g button:hover{background:var(--tint)}.g .x{border-style:dashed;border-color:var(--bad);color:var(--bad);text-decoration:line-through}.out{background:var(--bg);border-radius:10px;padding:.8rem;min-height:4rem}.out span{padding:.15rem .2rem;font-weight:600}.gap{color:var(--bad)}.re{color:var(--acc)}em{font-style:normal;font-size:.85rem;border:1px dashed var(--ink-2);color:var(--ink-2);border-radius:6px;padding:.1rem .5rem}dl{display:flex;flex-wrap:wrap;gap:.4rem 2.4rem;margin:1rem 0!important}dt{margin:0!important;font-weight:400!important;font-size:.93rem;color:var(--ink-2)}dd{margin:0!important;font-size:1.25rem}dd.bad,.say .bad{color:var(--bad)}.say .ok{color:var(--ok)}`,
})
export class VoiceLab {
  protected readonly bank = signal(false);
  protected readonly tcp = signal(false);
  protected readonly lost = signal(W.map((_, i) => i === 4 || i === 8));
  protected readonly src = computed(() => (this.bank() ? A : W));
  protected flip(i: number) { this.lost.update(a => a.map((v, j) => (j === i ? !v : v))); }
  /** Las pérdidas seguidas se recuperan en una sola espera. */
  protected first(i: number) { return this.lost()[i] && !this.lost()[i - 1]; }
  protected readonly n = computed(() => this.lost().filter(Boolean).length);
  protected readonly stops = computed(() => this.lost().filter((_, i) => this.first(i)).length);
  protected readonly msg = computed<[boolean, string, string]>(() => {
    const n = this.n(), b = this.bank();
    if (!n) return [true, 'Llegó todo.', 'Sin pérdidas, los dos protocolos entregan lo mismo. Selecciona alguna parte para que se pierda.'];
    if (this.tcp()) return b ? [true, 'El número llegó completo.', 'Tardó un instante más, y a nadie le importa. TCP es la opción correcta.'] : [false, 'No falta nada, pero se corta.', 'El programa no recibe lo que sigue hasta que llega lo que faltaba. En una conversación, esas pausas se acumulan y las personas empiezan a pisarse.'];
    return b ? [false, 'El número está incompleto.', 'UDP no avisa que falta algo ni lo repite. Aquí, perder una sola cifra arruina todo.'] : n < 5 ? [true, 'Se pierde alguna palabra y la charla sigue.', 'Es lo que le pasó a Kishori. Se entiende por el contexto, y nadie tuvo que esperar.'] : [false, 'Ya no se entiende.', 'UDP tolera pocas pérdidas. Con tantas, el problema está en la conexión y hay que buscarlo ahí.'];
  });
}
