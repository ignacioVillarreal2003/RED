import { Component, computed, signal } from '@angular/core';

const E = ['Ventas envía una difusión', 'Ventas usa la impresora de Contabilidad', 'Contabilidad se muda a otro edificio'];
interface St { s: [string, string][]; t: string; m: string; ok: boolean }
/** Tres departamentos con y sin router, ante las tres razones del video. */
@Component({
  selector: 'lab-divide',
  template: `<div class="lab"><div class="row" role="group" aria-label="Cómo se unen los departamentos"><button class="btn" type="button" [attr.aria-pressed]="m() === 0" (click)="m.set(0)">Solo switches</button><button class="btn" type="button" [attr.aria-pressed]="m() === 1" (click)="m.set(1)">Con router</button><button class="btn" type="button" [attr.aria-pressed]="m() === 2" (click)="m.set(2)">Con router y reglas</button></div>
    <p class="q">¿Qué ocurre?</p><div class="row" role="group" aria-label="Suceso">@for (x of E; track x; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="e() === i" (click)="e.set(i)">{{ x }}</button> }</div>
    <div class="d" [class.one]="!m()">@for (n of N; track n; let i = $index) { <section [class]="'c' + r().s[i][0]"><h4>{{ n }}</h4><p class="num">{{ m() ? '192.168.' + (i + 1) + '.0' : '192.168.1.0' }}</p><b>{{ r().s[i][1] }}</b></section> }</div>
    <p class="h">{{ m() ? 'Router: tres interfaces, tres dominios de difusión' : 'Switches: un solo dominio de difusión' }}</p>
    <p class="say" aria-live="polite"><strong [class]="r().ok ? 'ok' : 'bad'">{{ r().t }}</strong> {{ r().m }}</p></div>`,
  styles: `.q{margin:1rem 0 .5rem!important;font-weight:600}.d{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.7rem;margin:1.1rem 0 .5rem;padding:.6rem;border:2px dashed transparent;border-radius:16px}.d.one{border-color:var(--ink-2)}section{background:var(--bg);border:2px solid var(--line);border-radius:12px;padding:.8rem;min-width:0;display:grid;align-content:start;gap:.2rem}h4{margin:0!important;font-size:1rem;line-height:1.3}section p{margin:0!important;color:var(--ink-2);font-size:.9rem}section b{font-size:.95rem;line-height:1.35}.cg{border-color:var(--ok)}.cg b{color:var(--ok)}.cb{border-color:var(--bad)}.cb b{color:var(--bad)}.ca{border-color:var(--acc)}.ca b{color:var(--acc)}.cn b{color:var(--ink-2);font-weight:500}.h{text-align:center;color:var(--ink-2);font-size:.93rem;margin:0 0 1rem!important}.say .ok{color:var(--ok)}.say .bad{color:var(--bad)}@media(max-width:620px){.d{grid-template-columns:minmax(0,1fr)}}`,
})
export class DivideLab {
  protected readonly E = E; protected readonly N = ['Administración de redes', 'Contabilidad', 'Ventas'];
  protected readonly m = signal(0);
  protected readonly e = signal(0);
  protected readonly r = computed<St>(() => {
    const m = this.m(), e = this.e();
    if (e === 0) return m ? { s: [['n', 'No se entera'], ['n', 'No se entera'], ['a', 'La procesan todos']], ok: true, t: 'La difusión se queda en Ventas.', m: 'El router la recibe y no la reenvía.' }
      : { s: [['b', 'La procesan todos'], ['b', 'La procesan todos'], ['a', 'La procesan todos']], ok: false, t: 'Interrumpe a toda la empresa.', m: 'Los switches la copian en todos los puertos. Casi todos la abren para nada.' };
    if (e === 1) return m === 0 ? { s: [['n', 'No participa'], ['b', 'Su impresora aparece en Ventas'], ['a', 'La encuentra y la usa']], ok: false, t: 'Nada lo impide.', m: 'Están en la misma red. El mensaje no pasa por ningún equipo que pueda aplicar una regla.' }
      : m === 1 ? { s: [['n', 'No participa'], ['b', 'Su impresora sigue disponible'], ['a', 'Llega si conoce la dirección']], ok: false, t: 'Todavía puede.', m: 'La impresora ya no aparece sola en la lista, pero el router lleva los mensajes de una red a otra. Separar no es lo mismo que bloquear.' }
      : { s: [['n', 'No participa'], ['g', 'Impresora protegida'], ['n', 'El router lo rechaza']], ok: true, t: 'Ahora sí, bloqueado.', m: 'Como todo pasa por el router, allí se puede aplicar una regla.' };
    return m === 0 ? { s: [['n', 'Sin cambios'], ['b', 'Queda fuera de alcance'], ['n', 'Sin cambios']], ok: false, t: 'La red no llega hasta allí.', m: 'Un cable de cobre alcanza 100 metros. Extender la misma red entre edificios es posible, pero cada falla y cada difusión se extienden con ella.' }
      : { s: [['n', 'Sin cambios'], ['g', 'Conserva su propia red'], ['n', 'Sin cambios']], ok: true, t: 'Solo cambia el enlace.', m: 'Contabilidad se conecta al router desde el otro edificio, por fibra o por el servicio de un proveedor. Las demás redes no se tocan.' };
  });
}
