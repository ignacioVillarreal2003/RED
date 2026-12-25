import { Component, signal } from '@angular/core';

const T = '<h2>Protocolo de mascarilla</h2>\n<p>Cámbiala <strong>al salir</strong> de cada habitación.</p>\n<ul>\n  <li>Lávate las manos</li>\n  <li>Descarta la usada</li>\n</ul>';
/** Editor de HTML con vista previa. Angular limpia el código antes de mostrarlo. */
@Component({
  selector: 'lab-html',
  template: `<div class="lab"><div class="row"><button class="btn" type="button" (click)="v.set(strip())">Quitar las etiquetas</button><button class="btn" type="button" (click)="v.set(T)">Restaurar</button></div>
    <div class="b"><label class="field"><span>Lo que envía el servidor</span><textarea class="num" rows="10" spellcheck="false" [value]="v()" (input)="v.set($any($event.target).value)"></textarea></label><div><p class="q">Lo que muestra el navegador</p><div class="v" [innerHTML]="v()"></div></div></div></div>`,
  styles: `.b{display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin-top:1rem}.b>*{min-width:0}.q{margin:0 0 .4rem!important}textarea{width:100%;resize:vertical;min-height:15rem;padding:.8rem;border:2px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink);font-size:.86rem;line-height:1.6}.v{border:2px solid var(--line);border-radius:10px;padding:.9rem 1.1rem;min-height:15rem;max-height:26rem;background:var(--bg);overflow:auto;overflow-wrap:anywhere}.v ::ng-deep>:first-child{margin-top:0}.b .field{align-content:start}@media(max-width:680px){.b{grid-template-columns:minmax(0,1fr)}}`,
})
export class HtmlLab {
  protected readonly T = T;
  protected readonly v = signal(T);
  protected strip() { return new DOMParser().parseFromString(this.v(), 'text/html').body.textContent!.replace(/</g, '&lt;'); }
}
