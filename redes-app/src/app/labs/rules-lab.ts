import { Component, computed, signal } from '@angular/core';

const TXT = 'Una tableta cada ocho horas';
/** `f`: origen, destino y texto tal como los ve quien recibe. */
const R: { n: string; f: [string, string, string]; d: string }[] = [
  { n: 'Ninguna', f: ['Kishori', 'Srinivas', TXT], d: 'Los dos aplican las mismas seis reglas y el mensaje llega igual que salió.' },
  { n: 'Formato', f: ['Una tableta cada', 'ocho', 'horas Kishori Srinivas'], d: 'Llegan todos los datos, pero en otro orden. Quien recibe busca el origen en el primer campo y encuentra otra cosa.' },
  { n: 'Tamaño', f: ['', '', ''], d: 'El mensaje supera lo que admite el enlace. Como nadie lo dividió, se descarta entero y no llega nada.' },
  { n: 'Sincronización', f: ['Ksoi', 'Siia', [...TXT].filter((_, i) => i % 2 === 0).join('')], d: 'El receptor lee a la mitad de la velocidad y se pierde uno de cada dos símbolos.' },
  { n: 'Codificación', f: ['Ljtipsj', 'Tsjojwbt', [...TXT].map(c => (c === ' ' ? c : String.fromCharCode(c.charCodeAt(0) + 1))).join('')], d: 'Los bits son correctos, pero el receptor usa otra tabla para interpretarlos. Aquí, cada letra aparece corrida un lugar.' },
  { n: 'Encapsulamiento', f: ['', '', TXT], d: 'El texto está intacto, pero no tiene encabezado. La red no sabe a quién entregarlo ni quién lo envió. Es una carta sin sobre.' },
  { n: 'Patrón', f: ['', '', ''], d: 'El mensaje se perdió en el camino. Kishori no esperaba confirmación, así que cree que llegó.' },
];
/** Qué recibe el destino cuando falla cada una de las seis características de un protocolo. */
@Component({
  selector: 'lab-rules',
  template: `<div class="lab"><p class="q">¿Qué regla no se cumple?</p><div class="row" role="group" aria-label="Regla que falla">@for (r of R; track r.n; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="i === k()" (click)="k.set(i)">{{ r.n }}</button> }</div>
    <div class="two">@for (m of [R[0], c()]; track $index; let b = $index) {
      <section [class.err]="b && k()"><h4>{{ b ? 'Lo que se recibe' : 'Lo que se envía' }}</h4><dl>@for (h of H; track h; let i = $index) { <div><dt>{{ h }}</dt><dd [class.dif]="m.f[i] !== R[0].f[i]">{{ m.f[i] || 'Nada' }}</dd></div> }</dl></section> }</div>
    <p class="say" aria-live="polite"><strong>{{ k() ? c().n : 'Todo en orden' }}.</strong> {{ c().d }}</p></div>`,
  styles: `.q{margin-bottom:.6rem!important;font-weight:600}.two{margin-top:1.2rem}section{background:var(--bg);border:2px solid var(--line);border-radius:12px;padding:1rem 1.1rem;min-width:0}.err{border-color:var(--bad)}h4{margin:0 0 .6rem;font-size:1.02rem}dl{margin:0!important;display:grid;gap:.6rem}dt{font-weight:400!important;font-size:.9rem;color:var(--ink-2);margin:0!important}dd{margin:0!important;font:550 1rem/1.4 var(--mono);overflow-wrap:anywhere;min-height:1.4em}section:nth-child(1) dd,section dd{min-height:1.4rem}.dif{color:var(--bad)}`,
})
export class RulesLab {
  protected readonly R = R;
  protected readonly H = ['Origen', 'Destino', 'Mensaje'];
  protected readonly k = signal(0);
  protected readonly c = computed(() => R[this.k()]);
}
