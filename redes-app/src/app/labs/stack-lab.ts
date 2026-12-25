import { Component, computed, signal } from '@angular/core';
import { Player } from '../ui/player';

const CAPAS = ['Aplicación', 'Transporte', 'Internet', 'Acceso a la red'];
/** Bloques visibles del mensaje, de afuera hacia adentro. */
const B = [{ n: 'Ethernet', c: 4, from: 3 }, { n: 'IP', c: 3, from: 2 }, { n: 'TCP', c: 2, from: 1 }, { n: 'HTTP y datos', c: 1, from: 0 }, { n: 'Control', c: 4, from: 3 }];
/** side 0: emisor; 1: el cable; 2: receptor. `l`: capa que trabaja. */
const S = [
  { side: 0, l: 0, u: 'Datos', t: 'El servidor web prepara la respuesta: un encabezado HTTP y el HTML de la página.' },
  { side: 0, l: 1, u: 'Segmento', t: 'TCP divide la respuesta y agrega su encabezado a cada parte: puertos de origen y destino, y un número de secuencia para poder ordenarlas.' },
  { side: 0, l: 2, u: 'Paquete', t: 'IP agrega las direcciones IP de origen y destino. Sirven para todo el viaje, sin importar cuántas redes haya que cruzar.' },
  { side: 0, l: 3, u: 'Trama', t: 'Ethernet agrega las direcciones MAC del tramo actual y, al final, un valor de control para detectar errores.' },
  { side: 1, l: -1, u: 'Bits', t: 'La trama completa sale al cable como una señal. Para el medio, los encabezados y los datos son lo mismo: ceros y unos.' },
  { side: 2, l: 3, u: 'Trama', t: 'La tarjeta de red del destino comprueba el valor de control y que la dirección MAC sea la suya. Si está bien, quita esa capa.' },
  { side: 2, l: 2, u: 'Paquete', t: 'IP comprueba que la dirección de destino sea la de este equipo y entrega el contenido a TCP.' },
  { side: 2, l: 1, u: 'Segmento', t: 'TCP ordena las partes con el número de secuencia, confirma lo recibido y usa el puerto para saber a qué programa entregarlas.' },
  { side: 2, l: 0, u: 'Datos', t: 'El navegador recibe el mismo HTML que preparó el servidor. No se entera de nada de lo que ocurrió debajo.' },
];
/** Encapsulamiento y desencapsulamiento paso a paso. */
@Component({
  selector: 'lab-stack',
  imports: [Player],
  template: `<div class="lab"><div class="st">@for (w of ['Servidor web', 'Tu computadora']; track w; let i = $index) { <div><p>{{ w }}</p><ol>@for (c of CAPAS; track c; let k = $index) { <li [class.on]="s().side === i * 2 && s().l === k" [style.--c]="'var(--p' + (k + 1) + ')'">{{ c }}</li> }</ol></div> }<span class="w" [class.on]="s().side === 1" aria-hidden="true"></span></div>
    <div class="m" [class.bits]="s().side === 1"><p>{{ s().u }}</p><div role="img" [attr.aria-label]="'Partes: ' + vis().join(', ')">@for (b of B; track b.n) { <span [class.gone]="!has(b.from)" [style.--c]="'var(--p' + b.c + ')'" [class.data]="b.c === 1">{{ s().side === 1 ? BITS[$index] : b.n }}</span> }</div></div>
    <app-player [total]="9" [(at)]="at" [delay]="3800" />
    <p class="say" aria-live="polite"><strong>{{ s().side === 1 ? 'En el cable' : CAPAS[s().l] + (s().side ? ' del destino' : ' del origen') }}.</strong> {{ s().t }}</p></div>`,
  styles: `.st{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:clamp(1rem,12cqi,7rem);padding-bottom:26px}.st p{font-weight:650;margin-bottom:.5rem;text-align:center}ol{list-style:none;margin:0!important;padding:0!important;display:grid;gap:4px}li{margin:0!important;border:2px solid var(--line);background:var(--bg);border-radius:8px;padding:.55rem .5rem!important;text-align:center;line-height:1.25;transition:background .25s,border-color .25s}.st .on{background:var(--c);border-color:var(--c);color:var(--bg);font-weight:650}
    .w{position:absolute;left:25%;right:25%;bottom:6px;height:20px;border:3px solid var(--line);border-top:0;border-radius:0 0 10px 10px;transition:border-color .25s}.w.on{background:none!important;border-color:var(--acc)!important}
    .m{margin:.8rem 0 1.2rem}.m p{font-weight:650;margin-bottom:.4rem}.m div{display:flex;justify-content:center;gap:3px;height:56px}.m span{display:grid;place-items:center;overflow:hidden;white-space:nowrap;background:var(--c);color:var(--bg);font-weight:600;border-radius:6px;flex:1 1 0;min-width:0;font-size:clamp(.78rem,2.6cqi,1rem);transition:flex-grow .45s,opacity .35s}.m .data{flex-grow:2.2}.m .gone{flex-grow:0;opacity:0;margin-right:-3px}.bits span{font-family:var(--mono)}`,
})
export class StackLab {
  protected readonly CAPAS = CAPAS;
  protected readonly B = B;
  protected readonly BITS = ['0110', '1001', '0101', '1101 0010', '1010'];
  protected readonly at = signal(0);
  protected readonly s = computed(() => S[this.at()]);
  protected has(from: number) { return this.s().side === 1 || from <= this.s().l; }
  protected readonly vis = computed(() => B.filter(b => this.has(b.from)).map(b => b.n));
}
