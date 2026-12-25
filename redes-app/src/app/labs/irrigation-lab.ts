import { Component, DestroyRef, computed, inject, signal } from '@angular/core';

/** Lazo sensor, estación y accionador, con la posibilidad de cortar la red. */
@Component({
  selector: 'lab-irrigation',
  template: `<div class="lab">
    <div class="pl"><svg viewBox="0 0 640 210" preserveAspectRatio="none" role="img" [attr.aria-label]="'Humedad del suelo: ' + m().toFixed(0) + ' por ciento'">
      <rect class="band" x="0" [attr.y]="y(low() + 20)" width="640" [attr.height]="y(low()) - y(low() + 20)" />
      <polyline [attr.points]="line()" vector-effect="non-scaling-stroke" />
    </svg><span [style.top.%]="y(low() + 20) / 2.1">Cerrar: {{ low() + 20 }} %</span><span class="b" [style.top.%]="y(low()) / 2.1">Abrir: {{ low() }} %</span></div>
    <div class="st"><p><span>Humedad real</span><b class="num">{{ m().toFixed(0) }} %</b></p><p><span>Último dato recibido</span><b class="num">{{ seen().toFixed(0) }} %</b></p><p><span>Válvula</span><b [class.a]="open()">{{ open() ? 'Abierta' : 'Cerrada' }}</b></p></div>
    <div class="two">
      <label class="field"><span>Regar cuando baje de <output>{{ low() }} %</output></span><input type="range" min="15" max="60" [value]="low()" (input)="low.set(+$any($event.target).value)"></label>
      <div class="row"><button class="btn pri" type="button" (click)="toggle()">{{ on() ? 'Pausar' : 'Iniciar simulación' }}</button><button class="btn" type="button" [attr.aria-pressed]="cut()" (click)="cut.set(!cut())">{{ cut() ? 'Restablecer la red' : 'Cortar la red' }}</button></div>
    </div>
    <p class="say">{{ msg() }}</p></div>`,
  styles: `.pl{position:relative}.pl span{position:absolute;right:.6rem;translate:0 -100%;font-size:.88rem;color:var(--ink-2)}.pl .b{translate:0 0}svg{display:block;width:100%;height:210px;background:var(--bg);border-radius:8px}.band{fill:var(--tint)}polyline{fill:none;stroke:var(--acc);stroke-width:3}.st{display:flex;flex-wrap:wrap;gap:.5rem 2.4rem;margin:1rem 0 1.2rem}.st span{display:block;color:var(--ink-2);font-size:.95rem}.st b{font-size:1.35rem}.a{color:var(--acc)}.two{align-items:end}`,
})
export class IrrigationLab {
  protected readonly m = signal(52);
  protected readonly seen = signal(52);
  protected readonly low = signal(35);
  protected readonly open = signal(false);
  protected readonly on = signal(false);
  protected readonly cut = signal(false);
  private readonly hist = signal<number[]>([52]);
  private id: ReturnType<typeof setInterval> | undefined;
  protected readonly y = (v: number) => 200 - v * 1.9;
  protected readonly line = computed(() => this.hist().map((v, i) => `${(i * 640) / 79},${this.y(v)}`).join(' '));
  protected readonly msg = computed(() => {
    if (this.cut()) return this.open() ? 'La red está cortada con la válvula abierta. El sensor mide bien, pero la estación no se entera y nadie ordena cerrar: el suelo se inunda.' : 'La red está cortada con la válvula cerrada. La estación conserva un dato viejo y no puede ordenar el riego: el suelo se seca.';
    if (!this.on()) return 'Inicia la simulación. La franja clara es la zona de humedad que la estación intenta mantener.';
    return this.open() ? 'El dato bajó del umbral, así que la estación ordenó abrir la válvula. La cerrará cuando la humedad suba 20 puntos.' : 'El suelo pierde humedad poco a poco. El sensor informa y la estación compara cada dato con el umbral.';
  });
  constructor() { inject(DestroyRef).onDestroy(() => clearInterval(this.id)); }
  protected toggle() {
    this.on.set(!this.on());
    clearInterval(this.id);
    if (this.on()) this.id = setInterval(() => this.tick(), 280);
  }
  private tick() {
    this.m.update(v => Math.min(100, Math.max(2, v + (this.open() ? 2.3 : -1.1))));
    if (!this.cut()) {
      this.seen.set(this.m());
      if (this.m() < this.low()) this.open.set(true);
      else if (this.m() > this.low() + 20) this.open.set(false);
    }
    this.hist.update(h => [...h.slice(-79), this.m()]);
  }
}
