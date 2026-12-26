import { Component, computed, signal } from '@angular/core';
import { Player } from '../ui/player';
import { ICONS } from '../ui/icons';

/** `tx`: quién transmite. `rx`: hacia quién sale la señal del hub. `say`: globo de cada PC. */
interface St { t: string; x: string; tx: number[]; rx: number[]; hub?: 'bad' | 'on'; b: string[] }
const OK: St[] = [
  { t: 'Escuchar', x: 'PC1 tiene una trama para PC3. Antes de enviarla, su placa comprueba si hay señal en el cable. No la hay.', tx: [], rx: [], b: ['¿Hay alguien?', '', ''] },
  { t: 'Enviar', x: 'El medio está libre, así que transmite. Sigue escuchando mientras lo hace, para comparar lo que envía con lo que hay en el cable.', tx: [0], rx: [], b: ['Envío a PC3', '', ''] },
  { t: 'Repetir', x: 'El hub regenera cada bit y lo envía por todos los demás puertos. No sabe para quién es. PC2 también quería transmitir, pero oye señal y espera.', tx: [0], rx: [1, 2], hub: 'on', b: ['', 'Espero', ''] },
  { t: 'Aceptar o ignorar', x: 'Las dos reciben la trama entera. PC2 ve que la dirección de destino no es la suya y la descarta. PC3 se la queda.', tx: [], rx: [1, 2], b: ['', 'No es para mí', 'Es para mí'] },
];
const BAD: St[] = [
  { t: 'Dos escuchan a la vez', x: 'PC1 y PC2 tienen algo para enviar. Las dos escuchan en el mismo instante, y las dos encuentran silencio.', tx: [], rx: [], b: ['Está libre', 'Está libre', ''] },
  { t: 'Dos envían', x: 'Las dos transmiten. Ninguna hizo nada mal: la señal de la otra todavía no había llegado.', tx: [0, 1], rx: [], b: ['Envío', 'Envío', ''] },
  { t: 'Colisión', x: 'Las señales se mezclan y ninguna de las dos tramas se puede leer. Cada placa recibe algo mientras transmite, y eso delata el choque.', tx: [0, 1], rx: [0, 1, 2], hub: 'bad', b: ['', '', '¿Qué es esto?'] },
  { t: 'Avisar', x: 'Al detectarlo, cada una deja de enviar datos y emite 32 bits de refuerzo, la señal de atasco. Así todos se enteran de que hubo un choque.', tx: [0, 1], rx: [0, 1, 2], hub: 'bad', b: ['Atasco', 'Atasco', ''] },
  { t: 'Sortear una espera', x: 'Cada una elige al azar entre esperar 0 o 1 turno. Si vuelven a chocar, sortean entre 0 y 3; después entre 0 y 7. PC2 sacó 0, y PC1 sacó 1.', tx: [], rx: [], b: ['Espero 1', 'Espero 0', ''] },
  { t: 'Reintentar', x: 'PC2 vuelve a escuchar y envía. Cuando a PC1 le toca, oye señal y espera a que termine.', tx: [1], rx: [0, 2], hub: 'on', b: ['Ocupado', 'Envío', ''] },
];
const XY = [[110, 270], [320, 270], [530, 270]];
/** CSMA/CD con un hub, con y sin colisión. */
@Component({
  selector: 'lab-collision',
  imports: [Player],
  template: `<div class="lab"><div class="row" role="group" aria-label="Situación"><button class="btn" type="button" [attr.aria-pressed]="!hit()" (click)="hit.set(false); at.set(0)">Una sola envía</button><button class="btn" type="button" [attr.aria-pressed]="hit()" (click)="hit.set(true); at.set(0)">Dos a la vez</button></div>
    <svg viewBox="0 0 640 350" role="img" [attr.aria-label]="s().t">
      @for (p of XY; track $index; let i = $index) { <line [class]="s().hub === 'bad' ? 'bad' : ln(i)" [attr.x1]="p[0]" y1="240" [attr.x2]="320 + (i - 1) * 34" y2="78" /> }
      <g><rect [class]="'hub ' + (s().hub ?? '')" x="240" y="30" width="160" height="52" rx="10" /><text class="w" x="320" y="62" text-anchor="middle">Hub</text></g>
      @for (p of XY; track $index; let i = $index) { <g [attr.transform]="'translate(' + p[0] + ' ' + p[1] + ')'"><rect [class.on]="s().tx.includes(i)" class="pc" x="-34" y="-32" width="68" height="60" rx="12" /><path transform="translate(-22 -24) scale(1.1)" [attr.d]="pc" /><text y="54" text-anchor="middle">PC{{ i + 1 }}</text>
        @if (s().b[i]) { <rect class="bb" x="-76" y="-84" width="152" height="36" rx="10" /><text y="-60" text-anchor="middle">{{ s().b[i] }}</text> }</g> }</svg>
    <app-player [total]="list().length" [(at)]="at" [delay]="4200" /><p class="say" aria-live="polite"><strong>{{ s().t }}.</strong> {{ s().x }}</p></div>`,
  styles: `svg{display:block;width:100%;height:auto;margin:.8rem 0}line{stroke:var(--line);stroke-width:4}.out,.in{stroke:var(--p2);stroke-width:7;stroke-dasharray:14 9;animation:up .7s linear infinite}.in{stroke:var(--p1);animation-name:dn}line.bad{stroke:var(--bad);stroke-width:7;stroke-dasharray:3 6}@keyframes up{to{stroke-dashoffset:-23}}@keyframes dn{to{stroke-dashoffset:23}}@media(prefers-reduced-motion:reduce){line{animation:none!important}}
    .hub{fill:var(--ink-2)}.hub.on{fill:var(--acc)}.hub.bad{fill:var(--bad)}.pc{fill:var(--bg);stroke:var(--ink-2);stroke-width:1.5}.pc.on{stroke:var(--p2);stroke-width:4}path{fill:none;stroke:var(--ink);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.bb{fill:var(--bg);stroke:var(--acc);stroke-width:1.5}svg text{font-size:17px;font-weight:600}svg .w{fill:var(--bg)}@media(max-width:680px){svg text{font-size:27px}.bb{x:-100px;width:200px}}`,
})
export class CollisionLab {
  protected readonly XY = XY;
  protected readonly pc = ICONS.pc;
  protected readonly hit = signal(false);
  protected readonly at = signal(0);
  protected readonly list = computed(() => (this.hit() ? BAD : OK));
  protected readonly s = computed(() => this.list()[this.at()]);
  protected ln(i: number) { return this.s().tx.includes(i) ? 'out' : this.s().rx.includes(i) ? 'in' : ''; }
}
