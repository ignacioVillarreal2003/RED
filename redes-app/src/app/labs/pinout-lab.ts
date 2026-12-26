import { Component, computed, signal } from '@angular/core';

/** Colores de los hilos: nombre, par y si es el rayado. */
const H = [['Blanco y verde', 3, 1], ['Verde', 3, 0], ['Blanco y naranja', 2, 1], ['Naranja', 2, 0], ['Blanco y azul', 1, 1], ['Azul', 1, 0], ['Blanco y marrón', 4, 1], ['Marrón', 4, 0]] as const;
const T: Record<'A' | 'B', number[]> = { A: [0, 1, 2, 5, 4, 3, 6, 7], B: [2, 3, 0, 5, 4, 1, 6, 7] };
/** Actividad: llevar cada color a su contacto. */
@Component({
  selector: 'lab-pinout',
  template: `<div class="lab"><div class="row" role="group" aria-label="Norma">@for (k of ks; track k) { <button class="btn" type="button" [attr.aria-pressed]="n() === k" (click)="start(k)">T568{{ k }}</button> }</div>
    <p class="h">1. Elige un color</p>
    <div class="c" role="group" aria-label="Colores">@for (h of H; track h[0]; let i = $index) { <button type="button" [attr.aria-pressed]="hue() === i" [class.used]="pins().includes(i)" (click)="hue.set(i)"><i [style.--w]="col(i)" [class.st]="h[2]"></i>{{ h[0] }}</button> }</div>
    <p class="h">2. Toca el contacto donde va</p>
    <div class="p" role="group" aria-label="Contactos">@for (p of pins(); track $index; let i = $index) { <button type="button" [class.no]="checked() && p !== T[n()][i]" [class.si]="checked() && p === T[n()][i]" [attr.aria-label]="'Contacto ' + (i + 1) + ': ' + (p < 0 ? 'vacío' : H[p][0])" (click)="put(i)"><i [style.--w]="p < 0 ? 'transparent' : col(p)" [class.st]="p >= 0 && H[p][2]" [class.em]="p < 0"></i><b class="num">{{ i + 1 }}</b></button> }</div>
    <div class="row"><button class="btn pri" type="button" [disabled]="pins().includes(-1)" (click)="checked.set(true)">Verificar</button><button class="btn" type="button" (click)="show()">Mostrar la solución</button><button class="btn" type="button" (click)="start(n())">Reiniciar</button></div>
    <p class="say" aria-live="polite">{{ msg() }}</p></div>`,
  styles: `.h{font-weight:650;margin:1rem 0 .5rem!important}.c{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,122px),1fr));gap:.4rem}.c button{display:flex;gap:.6rem;align-items:center;border:1px solid var(--line);background:var(--bg);border-radius:8px;min-height:42px;padding:.3rem .7rem;text-align:left;line-height:1.2}.c button:hover{border-color:var(--acc)}.c [aria-pressed='true']{outline:3px solid var(--acc);outline-offset:-1px}.used{opacity:.5}.c i{width:30px;height:14px;border-radius:4px;flex:none}
    i{background:var(--w);box-shadow:inset 0 0 0 1px var(--w)}i.st{background:repeating-linear-gradient(90deg,#fff 0 6px,var(--w) 6px 11px)}
    .p{display:grid;grid-template-columns:repeat(8,1fr);border:2px solid var(--ink-2);border-radius:10px 10px 4px 4px;background:var(--bg);overflow:hidden;margin-bottom:1rem}.p button{border:0;background:none;padding:0 clamp(2px,1cqi,9px) .4rem;display:grid;gap:.4rem;justify-items:stretch;text-align:center}.p button:hover{background:var(--soft)}.p i{height:88px;border-radius:0 0 5px 5px}.p i.st{background:repeating-linear-gradient(180deg,#fff 0 8px,var(--w) 8px 14px)}.p i.em{box-shadow:inset 0 0 0 1.5px var(--line)}.si b{color:var(--ok)}.no{background:color-mix(in oklab,var(--bad) 18%,var(--bg))!important}.no b{color:var(--bad)}`,
})
export class PinoutLab {
  protected readonly H = H;
  protected readonly T = T;
  protected readonly ks = ['A', 'B'] as const;
  protected readonly n = signal<'A' | 'B'>('A');
  protected readonly pins = signal<number[]>(Array(8).fill(-1));
  protected readonly hue = signal(-1);
  protected readonly checked = signal(false);
  protected readonly shown = signal(false);
  protected col(i: number) { return `var(--p${H[i][1]})`; }
  protected start(k: 'A' | 'B') { this.n.set(k); this.pins.set(Array(8).fill(-1)); this.hue.set(-1); this.checked.set(false); this.shown.set(false); }
  protected show() { this.pins.set([...T[this.n()]]); this.checked.set(true); this.shown.set(true); }
  protected put(i: number) {
    const h = this.hue(); this.checked.set(false); this.shown.set(false);
    // Un hilo está en un solo contacto: al moverlo, deja libre el anterior. Sin color elegido, el toque lo retira.
    this.pins.update(p => p.map((x, k) => (k === i ? h : x === h ? -1 : x)));
    this.hue.set(-1);
  }
  private readonly ok = computed(() => this.pins().filter((p, i) => p === T[this.n()][i]).length);
  protected readonly msg = computed(() => {
    if (this.shown()) return `Este es el orden de T568${this.n()}. Reinicia y prueba a repetirlo de memoria.`;
    if (this.checked()) return this.ok() === 8 ? `Correcto: es T568${this.n()}. ${this.n() === 'A' ? 'El par verde ocupa 1 y 2; el naranja, 3 y 6.' : 'El par naranja ocupa 1 y 2; el verde, 3 y 6.'}` : `${this.ok()} de 8 en su lugar. Recuerda: los contactos 4 y 5 son siempre azules, 7 y 8 siempre marrones, y los contactos impares llevan siempre el hilo rayado.`;
    const left = this.pins().filter(p => p < 0).length;
    return this.hue() >= 0 ? `Tienes el hilo ${H[this.hue()][0].toLowerCase()}. Toca un contacto.` : left ? `Faltan ${left} contactos.` : 'Ya están los ocho. Verifica el orden.';
  });
}
