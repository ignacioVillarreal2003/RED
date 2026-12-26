import { Component, computed, signal } from '@angular/core';

export interface M { on: boolean; run: string; save: string | null; x: string }
export type Ev = 'name' | 'save' | 'cut' | 'erase';
const FAB = 'Router';
export const start = (): M => ({ on: true, run: FAB, save: null, x: 'El router arrancó sin configuración guardada. Usa los valores de fábrica.' });
/** Efecto de cada acción sobre las memorias. */
export function mem(s: M, e: Ev): M {
  if (e === 'cut') return s.on ? { ...s, on: false, run: '', x: `Se cortó la energía. La RAM se vació. ${s.run !== (s.save ?? FAB) ? `El nombre ${s.run} se perdió: no estaba guardado.` : 'No se perdió nada, porque no había cambios sin guardar.'}` } : { ...s, on: true, run: s.save ?? FAB, x: s.save ? `Arrancó. Copió la imagen desde la flash y la configuración desde la NVRAM. Se llama ${s.save}.` : 'Arrancó. En la NVRAM no había nada, así que usa los valores de fábrica.' };
  if (!s.on) return { ...s, x: 'Está apagado. Enciéndelo primero.' };
  if (e === 'name') { const run = s.run === 'R9' ? 'ABUJA' : 'R9'; return { ...s, run, x: `El cambio ya funciona, y solo existe en la RAM. ${s.save ? `Lo guardado sigue diciendo ${s.save}.` : 'En la NVRAM no hay nada.'}` }; }
  if (e === 'save') return { ...s, save: s.run, x: `La configuración en ejecución se copió a la NVRAM. Ahora ${s.run} sobrevive a un corte.` };
  return s.save === null ? { ...s, x: 'La NVRAM ya estaba vacía.' } : { ...s, save: null, x: 'Se borró lo guardado. El router sigue trabajando igual, porque usa la copia de la RAM. El efecto se verá en el próximo arranque.' };
}
/** ROM, flash, NVRAM y RAM ante cambios y cortes de energía. */
@Component({
  selector: 'lab-four-mem',
  template: `<div class="lab"><div class="g"><section><h4>ROM</h4><small>Permanente</small><p>Prueba de encendido y arranque</p></section><section><h4>Flash</h4><small>Permanente</small><p>Imagen del sistema</p></section><section [class.hi]="last() === 'save' || last() === 'erase'"><h4>NVRAM</h4><small>Permanente</small><p>{{ s().save ? 'hostname ' + s().save : 'Vacía' }}</p></section><section [class.off]="!s().on" [class.hi]="last() === 'name' || last() === 'cut'"><h4>RAM</h4><small>Se borra sin energía</small><p>{{ s().on ? 'hostname ' + s().run : 'Vacía' }}</p></section></div>
    <div class="row"><button class="btn" type="button" (click)="go('name')">Cambiar el nombre</button><button class="btn" type="button" (click)="go('save')">Guardar</button><button class="btn" type="button" (click)="go('erase')">Borrar lo guardado</button><button class="btn" type="button" (click)="go('cut')">{{ s().on ? 'Cortar la energía' : 'Encender' }}</button></div>
    <p class="k" [class.bad]="dirty()">{{ !s().on ? 'Apagado' : dirty() ? 'Hay cambios sin guardar' : s().save ? 'La RAM y la NVRAM coinciden' : 'No hay nada guardado' }}</p><p class="say" aria-live="polite">{{ s().x }}</p></div>`,
  styles: `.g{display:grid;grid-template-columns:repeat(4,1fr);gap:.6rem;margin-bottom:1rem}section{border:2px solid var(--line);border-radius:12px;background:var(--bg);padding:.8rem .9rem;min-height:8.5rem}section.hi{border-color:var(--acc)}section.off{border-style:dashed}h4{margin:0!important;font-size:1.05rem}small{color:var(--ink-2);font-size:.88rem}section p{margin-top:.7rem!important;font:600 .95rem/1.4 var(--mono);overflow-wrap:anywhere}.k{margin-top:.9rem!important;font-weight:600;color:var(--ok)}.k.bad{color:var(--bad)}.say{min-height:6rem}@media(max-width:680px){.g{grid-template-columns:1fr 1fr}}`,
})
export class FourMemLab {
  protected readonly s = signal<M>(start()); protected readonly last = signal<Ev | ''>('');
  protected readonly dirty = computed(() => this.s().on && this.s().run !== (this.s().save ?? FAB));
  protected go(e: Ev) { this.s.update(s => mem(s, e)); this.last.set(e); }
}
