import { Component, computed, signal } from '@angular/core';

/** Sensibilidad mínima y velocidad de enlace: 802.11n, dos flujos, canal de 20 MHz. */
const RATE: [dbm: number, mbps: number][] = [[-64, 144], [-65, 130], [-66, 116], [-70, 87], [-74, 58], [-77, 43], [-79, 29], [-82, 14]];
export interface Air { b5: boolean; m: number; w: number; c: number; v: number }
/** Señal, velocidad de enlace y lo que le toca a cada equipo. Modelo simple de interiores. */
export function air(a: Air) {
  const dbm = Math.round(20 - (a.b5 ? 47 : 40) - 30 * Math.log10(a.m) - a.w * (a.b5 ? 8 : 5)), rate = RATE.find(r => dbm >= r[0])?.[1] ?? 0, use = rate * .6;
  const k: [string, number][] = [['La señal', rate / 144], ['Los equipos que comparten', 1 / a.c], ['Los vecinos en el mismo canal', 1 / (1 + a.v)]];
  return { dbm, rate, each: use / a.c / (1 + a.v), why: k.sort((x, y) => x[1] - y[1])[0] };
}
/** Qué frena una red Wi-Fi: distancia, paredes, compañeros o vecinos. */
@Component({
  selector: 'lab-wifi-share',
  template: `<div class="lab"><div class="row" role="group" aria-label="Banda"><button class="btn" type="button" [attr.aria-pressed]="!s().b5" (click)="put('b5', false)">2.4 GHz</button><button class="btn" type="button" [attr.aria-pressed]="s().b5" (click)="put('b5', true)">5 GHz</button></div>
    <div class="g"><label class="field"><span>Distancia <output>{{ s().m }} m</output></span><input type="range" min="1" max="40" [value]="s().m" (input)="put('m', +$any($event.target).value)"></label><label class="field"><span>Paredes <output>{{ s().w }}</output></span><input type="range" min="0" max="4" [value]="s().w" (input)="put('w', +$any($event.target).value)"></label>
      <label class="field"><span>Equipos descargando <output>{{ s().c }}</output></span><input type="range" min="1" max="30" [value]="s().c" (input)="put('c', +$any($event.target).value)"></label><label class="field"><span>Redes vecinas ocupadas en tu canal <output>{{ s().v }}</output></span><input type="range" min="0" max="4" [value]="s().v" (input)="put('v', +$any($event.target).value)"></label></div>
    <dl class="o"><div><dt>Señal</dt><dd class="num">{{ r().dbm }} dBm</dd></div><div><dt>Velocidad del enlace</dt><dd class="num">{{ r().rate ? r().rate + ' Mbps' : 'sin conexión' }}</dd></div><div><dt>Le toca a cada uno</dt><dd class="num">{{ r().rate ? each() + ' Mbps' : '0' }}</dd></div></dl>
    <p class="say" aria-live="polite">{{ msg() }}</p></div>`,
  styles: `.g{display:grid;grid-template-columns:1fr 1fr;gap:1rem 1.6rem;margin:1.1rem 0}.o{display:grid;grid-template-columns:repeat(3,1fr);gap:.8rem;margin:0!important;padding:.9rem 0;border-block:1px solid var(--line)}.o dt{font-size:.93rem;color:var(--ink-2);font-weight:400}.o dd{margin:0!important;font-weight:650;font-size:1.2rem}.say{min-height:6rem;margin-top:.9rem!important}@media(max-width:600px){.g{grid-template-columns:1fr}.o dd{font-size:1.02rem}}`,
})
export class WifiShareLab {
  protected readonly s = signal<Air>({ b5: false, m: 8, w: 1, c: 6, v: 2 });
  protected put(k: keyof Air, v: number | boolean) { this.s.update(s => ({ ...s, [k]: v })); }
  protected readonly r = computed(() => air(this.s()));
  protected readonly each = computed(() => { const e = this.r().each; return e >= 10 ? Math.round(e) : e.toFixed(1); });
  protected readonly msg = computed(() => {
    const r = this.r(), [n, k] = r.why; if (!r.rate) return 'La señal no alcanza ni para la velocidad más baja. Acércate, o agrega un punto de acceso.';
    if (k > .8) return 'Nada lo frena demasiado. Así debería verse una buena conexión.';
    return `${n} es lo que más lo frena. ${n === 'La señal' ? 'Mover el punto de acceso ayuda más que contratar más velocidad.' : n.startsWith('Los eq') ? 'Todos usan el mismo aire, por turnos. Repartirlos en otro punto de acceso, en otro canal, ayuda. Acercarse, no.' : 'Cambia de canal. En 2.4 GHz solo el 1, el 6 y el 11 no se pisan entre sí. En 5 GHz hay más lugar.'}`;
  });
}
