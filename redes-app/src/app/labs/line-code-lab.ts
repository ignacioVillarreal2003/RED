import { Component, computed, signal } from '@angular/core';

export type LineCode = 'nrz' | 'man' | 'b45';
/** Tabla de 4B/5B: cada grupo de 4 bits se reemplaza por uno de 5. */
export const T45 = ['11110', '01001', '10100', '10101', '01010', '01011', '01110', '01111', '10010', '10011', '10110', '10111', '11010', '11011', '11100', '11101'];
/** Niveles por medio símbolo. En NRZ y en 4B/5B cada símbolo dura dos medios iguales. */
export function encode(bits: number[], code: LineCode): { line: number[]; lv: number[] } {
  if (code === 'man') return { line: bits, lv: bits.flatMap(b => (b ? [0, 1] : [1, 0])) };
  if (code === 'nrz') return { line: bits, lv: bits.flatMap(b => [b, b]) };
  const line = [0, 1].flatMap(k => [...T45[parseInt(bits.slice(k * 4, k * 4 + 4).join(''), 2)]].map(Number));
  let l = 0; // NRZI: un 1 cambia el nivel y un 0 lo mantiene
  return { line, lv: line.flatMap(b => { if (b) l = 1 - l; return [l, l]; }) };
}
/** Símbolos que un receptor con el reloj corrido leería fuera de lugar. Se vuelve a alinear en cada cambio de nivel. */
export function slips(lv: number[], code: LineCode, drift: number): boolean[] {
  const out: boolean[] = []; let run = 0;
  for (let i = 0; i < lv.length / 2; i++) {
    if (code === 'man' || i === 0 || lv[2 * i] !== lv[2 * i - 1]) run = 0;
    out.push((run + .5) * (drift / 100) > .5); run++;
  }
  return out;
}
const N: Record<LineCode, string> = { nrz: 'Un nivel por bit', man: 'Manchester', b45: '4B/5B' };
/** Comparación de códigos de línea con un receptor cuyo reloj no es perfecto. */
@Component({
  selector: 'lab-line-code',
  template: `<div class="lab">
    <div class="bits" role="group" aria-label="Bits que se envían">@for (b of bits(); track $index; let i = $index) { <button type="button" class="num" [class.one]="b" [attr.aria-label]="'Bit ' + (i + 1) + ': ' + b" (click)="flip(i)">{{ b }}</button> }</div>
    <div class="row"><button class="btn" type="button" (click)="bits.set([0,0,0,0,0,0,0,0])">Todo ceros</button><button class="btn" type="button" (click)="bits.set([0,1,0,0,1,1,0,1])">Mezcla</button><button class="btn" type="button" (click)="bits.set([1,1,1,1,1,1,1,1])">Todo unos</button></div>
    <svg viewBox="0 0 640 190" role="img" [attr.aria-label]="N[code()] + ': ' + changes() + ' cambios de nivel'">
      @for (s of cells(); track $index) { <line class="t" [attr.x1]="s.x" y1="26" [attr.x2]="s.x" y2="150" /><text [attr.x]="s.x + s.w / 2" y="18" text-anchor="middle">{{ s.b }}</text><circle [class.no]="s.bad" [attr.cx]="s.at" cy="170" r="6" /> }
      <path [attr.d]="path()" /></svg>
    <p class="k"><i></i> Momento en que el receptor lee <i class="no"></i> Lectura fuera de lugar</p>
    <div class="two"><label class="field"><span>Código</span><select (change)="code.set($any($event.target).value)">@for (c of keys; track c) { <option [value]="c" [selected]="c === code()">{{ N[c] }}</option> }</select></label>
      <label class="field"><span>Error del reloj del receptor <output>{{ drift() }} %</output></span><input type="range" min="0" max="16" [value]="drift()" (input)="drift.set(+$any($event.target).value)"></label></div>
    <dl><div><dt>Cambios de nivel</dt><dd class="num">{{ changes() }}</dd></div><div><dt>Símbolos enviados</dt><dd class="num">{{ sent() }}</dd></div><div><dt>Lecturas fuera de lugar</dt><dd class="num" [class.bad]="wrong()">{{ wrong() }}</dd></div></dl>
    <p class="say" aria-live="polite">{{ msg() }}</p></div>`,
  styles: `.bits{display:grid;grid-template-columns:repeat(8,1fr);gap:5px;margin-bottom:.8rem}.bits button{border:1px solid var(--line);background:var(--bg);border-radius:8px;min-height:46px;font-size:1.2rem}.bits .one{background:var(--acc);color:var(--bg);border-color:var(--acc)}
    svg{display:block;width:100%;height:auto;margin:1rem 0 .3rem}svg text{font:600 17px var(--mono)}.t{stroke:var(--line);stroke-width:1.5;stroke-dasharray:4 4}path{fill:none;stroke:var(--acc);stroke-width:4;stroke-linejoin:round}circle,.k i{fill:var(--ink-2);background:var(--ink-2)}circle.no,.k .no{fill:var(--bad);background:var(--bad)}
    .k{font-size:.92rem;color:var(--ink-2);margin-bottom:1rem!important}.k i{display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:.25rem}.k .no{margin-left:1rem}dl{display:flex;flex-wrap:wrap;gap:.6rem 2.4rem;margin:1rem 0 0!important}dt{margin:0!important;font-weight:400!important;font-size:.93rem;color:var(--ink-2)}dd{margin:0!important}@media(max-width:680px){svg text{font-size:29px}}`,
})
export class LineCodeLab {
  protected readonly N = N;
  protected readonly keys = Object.keys(N) as LineCode[];
  protected readonly bits = signal([0, 1, 0, 0, 1, 1, 0, 1]);
  protected readonly code = signal<LineCode>('nrz');
  protected readonly drift = signal(8);
  protected flip(i: number) { this.bits.update(b => b.map((x, k) => (k === i ? 1 - x : x))); }
  private readonly enc = computed(() => encode(this.bits(), this.code()));
  private readonly off = computed(() => slips(this.enc().lv, this.code(), this.drift()));
  protected readonly cells = computed(() => {
    const { line, lv } = this.enc(), w = 640 / line.length; let run = 0;
    return line.map((b, i) => { if (this.code() === 'man' || !i || lv[2 * i] !== lv[2 * i - 1]) run = 0; const at = (i - run + (run + .5) * (1 + this.drift() / 100)) * w; run++; return { b, w, x: i * w, at: Math.min(634, at), bad: this.off()[i] }; });
  });
  protected readonly path = computed(() => { const lv = this.enc().lv, h = 640 / lv.length, y = (l: number) => (l ? 45 : 135); return `M0 ${y(lv[0])}` + lv.map((l, i) => `V${y(l)}H${(i + 1) * h}`).join(''); });
  protected readonly changes = computed(() => this.enc().lv.filter((l, i, a) => i && l !== a[i - 1]).length);
  protected readonly sent = computed(() => (this.code() === 'man' ? 16 : this.enc().line.length));
  protected readonly wrong = computed(() => this.off().filter(Boolean).length);
  protected readonly msg = computed(() => {
    if (this.wrong()) return 'Sin cambios de nivel, el receptor no tiene con qué corregir su reloj. El error se acumula hasta que lee un bit en el lugar de otro.';
    if (this.code() === 'man') return 'Siempre hay un cambio en la mitad de cada bit, así que el reloj se corrige todo el tiempo. El precio: 16 medios bits para enviar 8, el doble de cambios.';
    if (this.code() === 'b45') return 'Los 8 bits se envían como 10. Un 1 cambia el nivel y un 0 lo mantiene. La tabla evita las filas largas de ceros, así que el reloj se corrige con solo un 25 % de símbolos extra.';
    return this.changes() ? 'Es el código más simple: alto para 1, bajo para 0. Con bits variados funciona. Prueba con todo ceros y sube el error del reloj.' : 'No hay ningún cambio. ¿Son ocho ceros, siete, o un cable desconectado? Sube el error del reloj.';
  });
}
