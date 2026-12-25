import { Component, computed, signal } from '@angular/core';

const K = [{ n: 'Solo números', b: 10, u: 'caracteres', lo: 8, hi: 20 }, { n: 'Letras minúsculas', b: 26, u: 'caracteres', lo: 8, hi: 20 }, { n: 'Letras, números y símbolos', b: 94, u: 'caracteres', lo: 8, hi: 20 }, { n: 'Palabras al azar', b: 7776, u: 'palabras', lo: 2, hi: 8 }];
/** Cuánto resiste una clave elegida al azar. */
@Component({
  selector: 'lab-pass',
  template: `<div class="lab"><div class="row" role="group" aria-label="Tipo de clave">@for (k of K; track k.n; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="t() === i" (click)="pick(i)">{{ k.n }}</button> }</div>
    <label class="field"><span>Longitud <output>{{ n() }} {{ K[t()].u }}</output></span><input type="range" [min]="K[t()].lo" [max]="K[t()].hi" [value]="n()" (input)="n.set(+$any($event.target).value)"></label>
    <div class="m" role="img" [attr.aria-label]="'Resistencia: ' + time()"><i [class.lo]="sec() < 3e7" [class.mid]="sec() >= 3e7 && sec() < 3e10" [style.width.%]="w()"></i></div>
    <p class="say" aria-live="polite">Probar todas las combinaciones llevaría <strong>{{ time() }}</strong>. {{ sec() < 3e7 ? 'Es poco: alguien con paciencia la encontraría.' : sec() < 3e10 ? 'Aceptable, aunque el equipo del atacante será más rápido cada año.' : 'Fuera del alcance de cualquier ataque por prueba y error.' }}</p></div>`,
  styles: `.field{margin:1rem 0}.m{height:22px;background:var(--bg);border-radius:6px;overflow:hidden}.m i{display:block;height:100%;background:var(--ok);transition:width .2s}.m .lo{background:var(--bad)}.m .mid{background:var(--p2)}`,
})
export class PassLab {
  protected readonly K = K;
  protected readonly t = signal(0);
  protected readonly n = signal(8);
  protected readonly sec = computed(() => K[this.t()].b ** this.n() / 1e6);
  protected readonly w = computed(() => Math.min(100, Math.max(3, (Math.log10(this.sec()) / 20) * 100)));
  protected pick(i: number) { this.t.set(i); this.n.set(K[i].lo); }
  protected readonly time = computed(() => { const s = this.sec(), f = (x: number, a: string, b: string) => `${x < 10 ? x.toFixed(1) : Math.round(x)} ${x.toFixed(1) === '1.0' ? a : b}`; if (s < 60) return f(s, 'segundo', 'segundos'); if (s < 3600) return f(s / 60, 'minuto', 'minutos'); if (s < 86400) return f(s / 3600, 'hora', 'horas'); if (s < 31557600) return f(s / 86400, 'día', 'días'); const y = s / 31557600; return y < 1000 ? f(y, 'año', 'años') : y < 1e6 ? Math.round(y / 1e3) + ' mil años' : y < 1e9 ? Math.round(y / 1e6) + ' millones de años' : 'miles de millones de años'; });
}
