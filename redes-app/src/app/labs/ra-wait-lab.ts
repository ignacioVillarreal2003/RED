import { Component, computed, signal } from '@angular/core';

/** Segundos entre anuncios periódicos en un router Cisco. */
const T = 200;
/** Cuánto espera un equipo hasta el primer anuncio. */
@Component({
  selector: 'lab-ra-wait',
  template: `<div class="lab"><label class="field"><span>Enciendes PC1 <output>{{ t() }} s</output></span><input type="range" min="5" max="195" step="5" [value]="t()" [attr.aria-valuetext]="t() + ' segundos después del último anuncio'" (input)="t.set(+$any($event.target).value)"></label><p class="u">después del último anuncio periódico</p>
    <label class="check"><input type="checkbox" [checked]="ask()" (change)="ask.set(!ask())">PC1 envía una solicitud de router al encenderse</label>
    <div class="bar" role="img" [attr.aria-label]="'Espera de ' + wait()"><i class="ra" style="left:0"></i><i class="ra" style="left:100%"></i><b [style.left.%]="t() / 2" [style.width.%]="ask() ? 1.2 : 100 - t() / 2" [class.ok]="ask()"></b><i class="pc" [style.left.%]="t() / 2"></i></div>
    <div class="ax num"><span>0 s<br>anuncio</span><span>200 s<br>anuncio</span></div>
    <dl><div><dt>PC1 espera</dt><dd class="num" [class.bad]="!ask()">{{ wait() }}</dd></div><div><dt>Mientras tanto tiene</dt><dd>Solo su dirección fe80</dd></div></dl>
    <p class="say" aria-live="polite">{{ ask() ? 'R1 no espera al próximo turno: responde a la solicitud con un anuncio. Es lo que hacen todos los sistemas actuales.' : 'Sin preguntar, PC1 depende del próximo anuncio periódico. Hasta entonces habla con sus vecinos y no puede salir.' }}</p></div>`,
  styles: `.u{color:var(--ink-2);font-size:.95rem;margin:.2rem 0 .7rem!important}.bar{position:relative;height:34px;margin:1.6rem .7rem .4rem;border-radius:8px;background:var(--bg);border:1px solid var(--line)}.bar b{position:absolute;top:0;bottom:0;background:var(--bad);opacity:.75;min-width:5px}.bar b.ok{background:var(--ok);opacity:1}.bar i{position:absolute;top:-9px;bottom:-9px;width:5px;margin-left:-2.5px;border-radius:3px;background:var(--p2)}.bar i.pc{background:var(--ink)}.ax{display:flex;justify-content:space-between;font-size:.9rem;color:var(--ink-2);line-height:1.3;margin-top:.8rem}.ax span:last-child{text-align:right}dl{display:flex;flex-wrap:wrap;gap:.7rem 2.200rem;margin:1.1rem 0 0}dt{margin:0;font-weight:400;font-size:.93rem;color:var(--ink-2)}dd{margin:0;font-weight:600}.bad{color:var(--bad)}`,
})
export class RaWaitLab {
  protected readonly t = signal(40); protected readonly ask = signal(false);
  protected readonly wait = computed(() => this.ask() ? 'menos de 2 s' : `${T - this.t()} s`);
}
