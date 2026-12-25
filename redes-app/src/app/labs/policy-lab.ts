import { Component, computed, signal } from '@angular/core';

const G = ['Administración', 'Estudiantes', 'Recursos Humanos', 'Contabilidad'], P = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
/** Reglas entre subredes y alcance de un equipo infectado. */
@Component({
  selector: 'lab-policy',
  template: `<div class="lab"><fieldset><legend>Qué subredes pueden comunicarse</legend>@for (p of P; track $index; let i = $index) { <label class="check"><input type="checkbox" [checked]="ok()[i]" (change)="flip(i)">{{ G[p[0]] }} y {{ G[p[1]] }}</label> }</fieldset>
    <p class="q">¿En qué subred aparece un equipo infectado?</p>
    <div class="g" role="group" aria-label="Subred afectada">@for (g of G; track g; let i = $index) { <button type="button" [attr.aria-pressed]="s() === i" [class.reach]="reach().includes(i)" (click)="s.set(i)"><b>{{ g }}</b><span class="num">10.0.{{ i + 1 }}.0/24</span><em>{{ i === s() ? 'Origen' : reach().includes(i) ? 'Puede alcanzarla' : 'Fuera de su alcance' }}</em></button> }</div>
    <p class="say" aria-live="polite">{{ msg() }}</p></div>`,
  styles: `fieldset{border:0;padding:0;margin:0;display:grid;grid-template-columns:1fr 1fr;gap:.2rem 1.2rem}legend{font-weight:600;padding:0;margin-bottom:.4rem}.q{font-weight:600;margin:1.2rem 0 .6rem!important}.g{display:grid;grid-template-columns:repeat(4,1fr);gap:.5rem;margin-bottom:1.1rem}.g button{border:2px solid var(--ok);background:var(--bg);border-radius:10px;padding:.7rem;display:grid;gap:.15rem;text-align:left;line-height:1.3;align-content:start;min-width:0}.g button:hover{background:var(--soft)}.g span,.g em{font-size:.9rem;font-style:normal;color:var(--ink-2)}.g .reach{border-color:var(--bad);border-style:dashed}.g [aria-pressed='true']{border-color:var(--bad);border-style:solid;background:color-mix(in oklab,var(--bad) 18%,var(--bg))}@media(max-width:780px){.g{grid-template-columns:1fr 1fr}fieldset{grid-template-columns:1fr}}@media(max-width:400px){.g button{padding:.6rem .4rem;font-size:.86rem}.g span{font-size:.8rem}}`,
})
export class PolicyLab {
  protected readonly G = G; protected readonly P = P;
  protected readonly ok = signal([true, true, true, true, true, true]);
  protected readonly s = signal(1);
  protected flip(i: number) { this.ok.update(a => a.map((v, k) => (k === i ? !v : v))); }
  /** Solo el alcance directo desde la subred afectada. */
  protected readonly reach = computed(() => P.flatMap((p, i) => (this.ok()[i] && p.includes(this.s()) ? [p[0] === this.s() ? p[1] : p[0]] : [])));
  protected readonly msg = computed(() => {
    const n = this.reach().length, g = G[this.s()];
    return n === 3 ? `Con todo permitido, dividir en subredes no contuvo nada: desde ${g} se llega a las otras tres. Quita permisos.` : n ? `Desde ${g} se llega de forma directa a ${this.reach().map(i => G[i]).join(' y ')}. Si alguna de ellas se infecta, el problema puede seguir desde ahí.` : `El problema queda encerrado en ${g}. También se cortó la comunicación legítima, así que conviene permitir solo lo que cada grupo necesita.`;
  });
}
