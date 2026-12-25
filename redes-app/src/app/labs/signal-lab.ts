import { Component, computed, signal } from '@angular/core';

type M = 'cobre' | 'fibra' | 'radio';
/** Un byte convertido en señal, con ruido y con la lectura del receptor. */
@Component({
  selector: 'lab-signal',
  template: `<div class="lab">
    <div class="row top"><div class="row" role="group" aria-label="Medio">@for (x of media; track x[0]) { <button class="btn" type="button" [attr.aria-pressed]="m() === x[0]" (click)="m.set(x[0])">{{ x[1] }}</button> }</div>
      <div class="row" role="group" aria-label="Letra enviada">@for (c of ['A', 'R', 'z']; track c) { <button class="btn num" type="button" [attr.aria-pressed]="ch() === c" (click)="ch.set(c)">{{ c }}</button> }</div></div>
    <svg viewBox="0 0 640 230" role="img" [attr.aria-label]="'Señal de la letra ' + ch()">
      @for (b of bits(); track $index; let i = $index) {
        <text class="num" [attr.x]="i * 80 + 40" y="22" text-anchor="middle">{{ b }}</text><line class="g" [attr.x1]="i * 80" y1="34" [attr.x2]="i * 80" y2="196" />
        @if (m() === 'fibra') { <rect class="lx" [attr.x]="i * 80 + 2" y="44" width="76" height="142" [attr.opacity]="0.06 + 0.8 * lvl()[i]" /> }
        <text [class]="'num ' + (got()[i] === b ? 'ok' : 'ko')" [attr.x]="i * 80 + 40" y="218" text-anchor="middle">{{ got()[i] }}</text>
      }
      @if (m() !== 'fibra') { <path class="w" [attr.d]="wave()" /> }
      @if (m() === 'cobre') { <line class="th" x1="0" x2="640" y1="115" y2="115" /> }
    </svg>
    <div class="two"><label class="field"><span>Ruido en el medio <output>{{ noise() }} %</output></span><input type="range" min="0" max="100" [value]="noise()" (input)="noise.set(+$any($event.target).value)"></label><div class="row"><button class="btn" type="button" (click)="roll()">Enviar de nuevo</button></div></div>
    <p class="say" aria-live="polite">{{ text[m()] }} @if (errs()) { <strong>El receptor leyó mal {{ errs() }} {{ errs() === 1 ? 'bit' : 'bits' }}</strong> y entendió {{ gotChar() }}. } @else { <strong>El receptor leyó {{ ch() }} correctamente.</strong> }</p></div>`,
  styles: `.top{justify-content:space-between;margin-bottom:1rem}svg{width:100%;height:auto;background:var(--bg);border-radius:8px;margin-bottom:1rem}svg text{font-size:20px;font-weight:600}.g{stroke:var(--line)}.w{fill:none;stroke:var(--acc);stroke-width:3;stroke-linejoin:round}.th{stroke:var(--ink-2);stroke-dasharray:4 6}.lx{fill:var(--acc);transition:opacity .2s}svg .ko{fill:var(--bad)}svg .ok{fill:var(--ink-2)}.two{align-items:end}`,
})
export class SignalLab {
  protected readonly media: [M, string][] = [['cobre', 'Cobre'], ['fibra', 'Fibra óptica'], ['radio', 'Radio']];
  protected readonly text: Record<M, string> = {
    cobre: 'Voltaje alto para el 1 y bajo para el 0. La línea punteada es el umbral con el que decide el receptor.',
    fibra: 'Luz intensa para el 1 y tenue para el 0. La interferencia eléctrica no afecta a la luz: aquí el ruido representa pérdidas y defectos del enlace.',
    radio: 'La onda cambia de amplitud: grande para el 1 y pequeña para el 0. Es una versión simplificada de lo que hace Wi-Fi.',
  };
  protected readonly m = signal<M>('cobre');
  protected readonly ch = signal('A');
  protected readonly noise = signal(15);
  private readonly rnd = signal([.3, -.7, .5, -.2, .8, -.9, .6, -.4]);
  protected readonly bits = computed(() => [...this.ch().charCodeAt(0).toString(2).padStart(8, '0')].map(Number));
  protected readonly lvl = computed(() => this.bits().map((b, i) => Math.min(1.25, Math.max(-.25, b + this.rnd()[i] * (this.noise() / 100) * .85))));
  protected readonly got = computed(() => this.lvl().map(v => (v > .5 ? 1 : 0)));
  protected readonly errs = computed(() => this.got().filter((g, i) => g !== this.bits()[i]).length);
  protected readonly gotChar = computed(() => { const v = parseInt(this.got().join(''), 2); return v > 32 && v < 127 ? String.fromCharCode(v) : 'un código que no corresponde a una letra'; });
  protected readonly wave = computed(() => {
    const l = this.lvl(), k = this.noise() / 100, p: string[] = [];
    for (let x = 0; x < 640; x += 2) {
      const v = l[Math.floor(x / 80)], j = Math.sin(x * 1.7) * Math.cos(x * .61) * k * 9;
      p.push(`${x} ${(this.m() === 'cobre' ? 170 - v * 110 + j : 115 - Math.sin((x / 80) * Math.PI * 8) * (12 + Math.max(0, v) * 50) + j).toFixed(1)}`);
    }
    return 'M' + p.join('L');
  });
  protected roll() { this.rnd.set(Array.from({ length: 8 }, () => Math.random() * 2 - 1)); }
}
