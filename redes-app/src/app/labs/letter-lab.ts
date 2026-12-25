import { Component, computed, signal } from '@angular/core';

const P = [
  { k: 'org', t: 'Kishori, estación de enfermería', c: 'Dirección del remitente', n: 'Dirección de origen', d: 'Quién envía. Si algo sale mal, permite avisarle o devolver el envío.' },
  { k: 'sel', t: 'Sello', c: 'Sello', n: 'Fin de la trama', d: 'En la comparación del curso, marca el final. En una trama Ethernet, lo último es el control de errores.' },
  { k: 'des', t: 'Asha, 1400 Main Street, Ohio', c: 'Dirección del destinatario', n: 'Dirección de destino', d: 'Es lo único que necesita leer quien transporta el sobre.' },
  { k: 'ini', t: 'Querida', c: 'Saludo', n: 'Inicio del mensaje', d: 'Avisa que lo que sigue es el mensaje. No aporta contenido, pero prepara a quien lee.' },
  { k: 'nom', t: 'Asha:', c: 'Nombre del destinatario', n: 'Destino, otra vez', d: 'La carta también dice para quién es. Un paquete IP dentro de una trama repite la idea: tiene su propio destino.' },
  { k: 'dat', t: 'Acabo de volver de mi viaje. Pensé que te gustaría ver mis fotos.', c: 'Contenido', n: 'Datos encapsulados', d: 'Lo que de verdad importa. El correo no lo lee ni lo necesita para entregar el sobre.' },
  { k: 'fir', t: 'Kishori', c: 'Firma', n: 'Origen, otra vez', d: 'Quién escribió el mensaje, que puede no ser quien lo despachó.' },
];
/** La carta y el sobre, con el equivalente de cada parte en una red. */
@Component({
  selector: 'lab-letter',
  template: `<div class="lab"><div class="row"><button class="btn" type="button" [attr.aria-pressed]="open()" (click)="toggle()">{{ open() ? 'Volver a cerrar el sobre' : 'Abrir el sobre' }}</button></div>
    <div class="w"><div class="env" role="group" aria-label="Sobre">@for (p of P.slice(0, 3); track p.k) { <button type="button" [class]="p.k" [attr.aria-pressed]="s() === p.k" (click)="s.set(p.k)">{{ p.t }}</button> }</div>
      @if (open()) { <div class="let" role="group" aria-label="Carta">@for (p of P.slice(3); track p.k) { <button type="button" [class]="p.k" [attr.aria-pressed]="s() === p.k" (click)="s.set(p.k)">{{ p.t }}</button> }</div> } @else { <p class="hid">La carta está adentro. Desde afuera solo se lee el sobre.</p> }</div>
    <p class="say" aria-live="polite"><strong>{{ c().c }} → {{ c().n.toLowerCase() }}.</strong> {{ c().d }}</p></div>`,
  styles: `.w{display:grid;grid-template-columns:1.15fr 1fr;gap:1.2rem;margin-top:1.1rem;align-items:center}.env,.let{background:var(--bg);border:2px solid var(--ink-2);border-radius:8px;padding:1rem;min-height:15.5rem}.env{display:grid;grid-template-columns:1fr auto;grid-template-rows:auto 1fr}.w button{border:0;border-bottom:3px solid var(--p1);background:none;text-align:left;padding:.4rem .3rem;min-height:40px;line-height:1.35}.w .org{max-width:12rem;border-color:var(--p2);font-size:.93rem}.w .sel{border:2px dashed var(--p4);width:58px;height:66px;text-align:center;font-size:.9rem;padding:0}.w .des{grid-column:1/-1;align-self:center;justify-self:center;max-width:14rem;font-weight:600}
    .let{display:flex;flex-wrap:wrap;gap:.3rem .5rem;align-content:start}.w .ini{border-color:var(--p4)}.w .dat{border-color:var(--p3);width:100%}.w .fir{border-color:var(--p2);margin-left:auto}.w button:hover{background:var(--soft)}.w [aria-pressed='true']{background:var(--acc)!important;color:var(--bg);border-radius:5px}.hid{color:var(--ink-2);text-align:center}@media(max-width:680px){.w{grid-template-columns:1fr}.hid{min-height:3rem}}`,
})
export class LetterLab {
  protected readonly P = P;
  protected readonly s = signal('des');
  protected readonly open = signal(false);
  protected readonly c = computed(() => P.find(p => p.k === this.s())!);
  protected toggle() { this.open.update(o => !o); this.s.set(this.open() ? 'dat' : 'des'); }
}
