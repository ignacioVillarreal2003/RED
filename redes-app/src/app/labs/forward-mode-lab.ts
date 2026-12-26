import { Component, computed, signal } from '@angular/core';
import { nf } from '../viz/viz';

export type Mode = 'sf' | 'ff' | 'fr';
export type Err = 'no' | 'runt' | 'bit';
export const MODES: { id: Mode; n: string }[] = [{ id: 'sf', n: 'Almacenar y reenviar' }, { id: 'fr', n: 'Libre de fragmentos' }, { id: 'ff', n: 'Avance rápido' }];
/** Preámbulo y delimitador de inicio, en bytes. */
export const PRE = 8;
/** Bytes de la trama que el switch espera antes de empezar a reenviarla. */
export const need = (m: Mode, size: number) => (m === 'sf' ? size : Math.min(size, m === 'fr' ? 64 : 6));
/** Espera, en microsegundos, desde el primer bit que entra hasta el primero que sale. */
export const wait = (m: Mode, size: number, mbps: number) => ((PRE + need(m, size)) * 8) / mbps;
/** ¿El switch descarta la trama? Un fragmento mide 40 bytes. */
export const drops = (m: Mode, e: Err) => (e === 'runt' ? m !== 'ff' : e === 'bit' ? m === 'sf' : false);
/** Cuánto lee un switch antes de decidir. */
@Component({
  selector: 'lab-forward-mode',
  template: `<div class="lab"><div class="row" role="group" aria-label="Método">@for (x of MODES; track x.id) { <button class="btn" type="button" [attr.aria-pressed]="m() === x.id" (click)="m.set(x.id)">{{ x.n }}</button> }</div>
    <div class="ct"><label class="field"><span>Trama</span><select [disabled]="e() === 'runt'" (change)="z.set(+$any($event.target).value)">@for (s of Z; track s) { <option [value]="s" [selected]="s === z()">{{ s }} bytes</option> }</select></label><label class="field"><span>Velocidad</span><select (change)="v.set(+$any($event.target).value)">@for (s of V; track s) { <option [value]="s" [selected]="s === v()">{{ s < 1000 ? s + ' Mbps' : s / 1000 + ' Gbps' }}</option> }</select></label>
      <label class="field"><span>Estado de la trama</span><select (change)="e.set($any($event.target).value)"><option value="no">Sana</option><option value="runt">Restos de una colisión, 40 bytes</option><option value="bit">Un bit cambiado en los datos</option></select></label></div>
    <div class="f" role="img" [attr.aria-label]="'Lee ' + rd() + ' de ' + size() + ' bytes antes de decidir'"><i [style.width.%]="pc()"></i><span>Leído antes de decidir</span></div>
    <dl class="num"><div><dt>Lee</dt><dd>{{ rd() }} de {{ size() }} bytes</dd></div><div><dt>Espera</dt><dd>{{ us() }}</dd></div><div><dt>Resultado</dt><dd [class]="bad() ? 'bad' : 'ok'">{{ dr() ? 'La descarta' : e() === 'no' ? 'La reenvía' : 'Reenvía el error' }}</dd></div></dl>
    <p class="say" aria-live="polite">{{ msg() }}</p></div>`,
  styles: `.ct{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.8rem;margin:1rem 0}.f{position:relative;height:46px;border:2px solid var(--line);border-radius:8px;background:var(--bg);overflow:hidden}.f i{position:absolute;inset:0 auto 0 0;background:var(--acc);opacity:.35;border-right:3px solid var(--acc);transition:width .3s}.f span{position:absolute;inset:0;display:grid;place-items:center;font-size:.93rem;font-weight:600}dl{display:grid;grid-template-columns:repeat(3,1fr);gap:.8rem;margin:1.1rem 0!important}dt{font:500 .93rem var(--sans);color:var(--ink-2);margin:0!important}dd{margin:0!important}.ok{color:var(--ok)}.bad{color:var(--bad)}.say{min-height:6.5rem}@media(max-width:680px){.ct{grid-template-columns:1fr}dl{grid-template-columns:1fr;gap:.4rem}dl div{display:flex;justify-content:space-between;gap:1rem}}@media(prefers-reduced-motion:reduce){.f i{transition:none}}`,
})
export class ForwardModeLab {
  protected readonly MODES = MODES; protected readonly Z = [64, 512, 1518, 9018]; protected readonly V = [100, 1000, 10000];
  protected readonly m = signal<Mode>('sf'); protected readonly z = signal(1518); protected readonly v = signal(1000); protected readonly e = signal<Err>('no');
  protected readonly size = computed(() => (this.e() === 'runt' ? 40 : this.z()));
  protected readonly rd = computed(() => need(this.m(), this.size()));
  protected readonly pc = computed(() => Math.max(1, (100 * this.rd()) / this.size()));
  protected readonly dr = computed(() => drops(this.m(), this.e()));
  protected readonly bad = computed(() => this.e() !== 'no' && !this.dr());
  protected readonly us = computed(() => { const w = wait(this.m(), this.size(), this.v()); return w >= 1 ? `${nf(w, w < 100 ? 2 : 0)} µs` : `${nf(w * 1000, w < .1 ? 1 : 0)} ns`; });
  protected readonly msg = computed(() => {
    const m = this.m(), e = this.e();
    if (e === 'no') return m === 'sf' ? 'Recibe todo, calcula el CRC y recién entonces reenvía. Cuanto más larga la trama, más espera.' : m === 'ff' ? 'Con seis bytes ya sabe el destino. La trama empieza a salir mientras todavía está entrando, y la espera no depende de su tamaño.' : 'Espera 64 bytes. Si llegaron, no hubo una colisión normal. La espera también es fija.';
    if (e === 'runt') return m === 'ff' ? 'Leyó el destino y lo reenvió. Los restos ocupan otro enlace, y los descarta la tarjeta del que recibe.' : 'La trama terminó antes de los 64 bytes. Es un fragmento, y no pasa de aquí.';
    return m === 'sf' ? 'El CRC calculado no coincide con el que trae la trama. La descarta, y el error no sale de este tramo.' : `El error está más allá de lo que leyó. Cuando llega el CRC, al final, ${m === 'fr' ? 'casi ' : ''}toda la trama ya salió. La descarta el equipo de destino.`;
  });
}
