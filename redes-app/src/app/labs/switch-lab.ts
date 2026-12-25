import { Component, computed, signal } from '@angular/core';

const H = ['PC', 'Portátil', 'Impresora', 'Servidor'], M = ['…:1A', '…:2B', '…:3C', '…:4D'];
/** Cómo un switch aprende en qué puerto está cada equipo. */
@Component({
  selector: 'lab-switch',
  template: `<div class="lab"><div class="two"><label class="field"><span>Envía</span><select [value]="a()" (change)="a.set(+$any($event.target).value)">@for (h of H; track h; let i = $index) { <option [value]="i" [selected]="i === a()">{{ h }}</option> }</select></label><label class="field"><span>Recibe</span><select [value]="b()" (change)="b.set(+$any($event.target).value)">@for (h of H; track h; let i = $index) { <option [value]="i" [selected]="i === b()">{{ h }}</option> }</select></label></div>
    <div class="row"><button class="btn pri" type="button" [disabled]="a() === b()" (click)="send()">Enviar un mensaje</button><button class="btn" type="button" (click)="reset()">Vaciar la tabla</button></div>
    <div class="p" role="img" aria-label="Puertos del switch">@for (h of H; track h; let i = $index) { <div [class.in]="last()?.a === i" [class.out]="last()?.out?.includes(i)"><b>{{ h }}</b><span class="num">MAC {{ M[i] }}</span><em>{{ last()?.a === i ? 'Entra' : last()?.out?.includes(i) ? 'Sale' : '' }}</em><i>Puerto {{ i + 1 }}</i></div> }</div>
    <table class="t"><thead><tr><th>Dirección aprendida</th><th>Puerto</th></tr></thead><tbody>@for (i of known(); track i) { <tr><td class="num">{{ M[i] }} ({{ H[i] }})</td><td>{{ i + 1 }}</td></tr> } @empty { <tr><td colspan="2">Vacía: el switch acaba de encenderse.</td></tr> }</tbody></table>
    <p class="say" aria-live="polite">{{ msg() }}</p></div>`,
  styles: `.row{margin:1rem 0}.p{display:grid;grid-template-columns:repeat(4,1fr);gap:.5rem;margin-bottom:1rem}.p div{border:2px solid var(--line);background:var(--bg);border-radius:10px;padding:.7rem;display:grid;gap:.15rem;line-height:1.3}.p span,.p i{font-size:.88rem;font-style:normal;color:var(--ink-2)}em{min-height:1.4em;font-style:normal;font-weight:700;color:var(--acc)}.p .in{border-color:var(--ink)}.p .out{border-color:var(--acc);background:var(--tint)}@media(max-width:680px){.p{grid-template-columns:1fr 1fr}}`,
})
export class SwitchLab {
  protected readonly H = H;
  protected readonly M = M;
  protected readonly a = signal(0);
  protected readonly b = signal(2);
  protected readonly known = signal<number[]>([]);
  protected readonly last = signal<{ a: number; b: number; out: number[] } | null>(null);
  protected send() {
    const a = this.a(), b = this.b(), out = this.known().includes(b) ? [b] : [0, 1, 2, 3].filter(i => i !== a);
    this.last.set({ a, b, out });
    if (!this.known().includes(a)) this.known.update(k => [...k, a].sort());
  }
  protected reset() { this.known.set([]); this.last.set(null); }
  protected readonly msg = computed(() => {
    const l = this.last();
    if (!l) return 'Envía un mensaje y observa por qué puertos sale. Después haz que el destinatario conteste y repite el envío.';
    return l.out.length > 1 ? `El switch no sabe dónde está ${H[l.b]}, así que copia el mensaje en todos los demás puertos. De paso aprendió que ${H[l.a]} está en el puerto ${l.a + 1}.` : `${H[l.b]} figura en la tabla: el mensaje sale solo por el puerto ${l.b + 1} y los demás equipos ni se enteran.`;
  });
}
