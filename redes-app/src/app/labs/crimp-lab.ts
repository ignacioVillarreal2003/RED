import { Component, computed, signal } from '@angular/core';

/** Hilos: par (0 azul, 1 naranja, 2 verde, 3 marrón) y si es el rayado. */
const H = [['Azul', 0, 0], ['Blanco y azul', 0, 1], ['Naranja', 1, 0], ['Blanco y naranja', 1, 1], ['Verde', 2, 0], ['Blanco y verde', 2, 1], ['Marrón', 3, 0], ['Blanco y marrón', 3, 1]] as const;
const B = [3, 2, 5, 0, 1, 4, 7, 6], A = [5, 4, 3, 0, 1, 2, 7, 6], S = [3, 2, 5, 4, 1, 0, 7, 6];
const P = [{ n: 'Cable correcto', e: [B, B] }, { n: 'Una norma en cada punta', e: [B, A] }, { n: 'Pares separados', e: [S, S] }, { n: 'Dos hilos cambiados', e: [B, [3, 2, 5, 0, 1, 4, 6, 7]] }];
const PIN = [[0, 1], [2, 5], [3, 4], [6, 7]];
/** Armado de un cable de red y prueba de los ocho contactos. */
@Component({
  selector: 'lab-crimp',
  template: `<div class="lab"><div class="row" role="group" aria-label="Ejemplos">@for (p of P; track p.n) { <button class="btn" type="button" [attr.aria-pressed]="is(p.e)" (click)="e.set([p.e[0], p.e[1]]); sel.set(null)">{{ p.n }}</button> }</div>
    <div class="c">@for (x of e(); track $index; let k = $index) {
      @if (k) { <svg viewBox="0 0 800 110" preserveAspectRatio="none" aria-hidden="true">@for (w of e()[0]; track w; let i = $index) { <line [attr.x1]="i * 100 + 50" y1="0" [attr.x2]="e()[1].indexOf(w) * 100 + 50" y2="110" [style.stroke]="col(w)" [attr.stroke-dasharray]="H[w][2] ? '7 5' : null" vector-effect="non-scaling-stroke" /> }</svg> }
      <div class="p" [class.dn]="k" role="group" [attr.aria-label]="'Extremo ' + (k + 1)">@for (w of x; track w; let i = $index) { <button type="button" [style.--w]="col(w)" [class.st]="H[w][2]" [attr.aria-pressed]="sel()?.[0] === k && sel()?.[1] === i" [attr.aria-label]="'Extremo ' + (k + 1) + ', contacto ' + (i + 1) + ': ' + H[w][0]" (click)="tap(k, i)"><i></i><b class="num">{{ i + 1 }}</b></button> }</div> }</div>
    <dl><div><dt>Continuidad</dt><dd [class]="r().line ? 'ok' : 'bad'">{{ r().line ? 'Los 8 contactos coinciden' : r().bad + ' contactos no coinciden' }}</dd></div><div><dt>Pares</dt><dd [class]="r().pairs ? 'ok' : 'bad'">{{ r().pairs ? 'Cada señal usa un par trenzado' : 'Hay señales repartidas en dos pares' }}</dd></div></dl>
    <p class="say" aria-live="polite">{{ msg() }}</p></div>`,
  styles: `.c{margin:1.2rem 0}.c svg{display:block;width:100%;height:90px}line{stroke-width:4}.p{display:grid;grid-template-columns:repeat(8,1fr);border:2px solid var(--ink-2);border-radius:8px;background:var(--bg);overflow:hidden}.p button{border:0;background:none;padding:0 clamp(2px,1cqi,8px) .3rem;display:grid;gap:.3rem;justify-items:stretch;text-align:center}.p i{height:44px;background:var(--w);border-radius:0 0 4px 4px}.p .st i{background:repeating-linear-gradient(180deg,#fff 0 7px,var(--w) 7px 12px);box-shadow:inset 0 0 0 1px var(--w)}.dn i{order:2;border-radius:4px 4px 0 0}.dn button{padding-block:.3rem 0}.p button:hover{background:var(--soft)}.p [aria-pressed='true']{background:var(--acc)!important;color:var(--bg)}
    dl{display:flex;flex-wrap:wrap;gap:.6rem 2.4rem;margin:0!important}dt{margin:0!important;font-weight:400!important;font-size:.93rem;color:var(--ink-2)}dd{margin:0!important;font-weight:650}`,
})
export class CrimpLab {
  protected readonly H = H;
  protected readonly P = P;
  protected readonly e = signal<number[][]>([B, B]);
  protected readonly sel = signal<[number, number] | null>(null);
  protected col(w: number) { return `var(--p${H[w][1] + 1})`; }
  protected is(e: number[][]) { return JSON.stringify(e) === JSON.stringify(this.e()); }
  protected tap(k: number, i: number) {
    const s = this.sel();
    if (!s || s[0] !== k) { this.sel.set([k, i]); return; }
    this.sel.set(null);
    this.e.update(e => e.map((x, j) => { if (j !== k) return x; const y = [...x]; [y[i], y[s[1]]] = [y[s[1]], y[i]]; return y; }));
  }
  protected readonly r = computed(() => {
    const [a, b] = this.e(), bad = a.filter((w, i) => b[i] !== w).length;
    return { bad, line: !bad, pairs: [a, b].every(x => PIN.every(([p, q]) => H[x[p]][1] === H[x[q]][1])) };
  });
  protected readonly msg = computed(() => {
    const r = this.r(), [a, b] = this.e(), s = this.sel();
    if (s) return `Elegiste el hilo ${H[this.e()[s[0]][s[1]]][0].toLowerCase()}. Selecciona otro del mismo extremo para intercambiarlos.`;
    if (r.line && r.pairs) return 'El cable está bien armado. Selecciona dos hilos de un mismo extremo para intercambiarlos y ver qué se rompe.';
    if (r.line) return 'Es la falla más engañosa. Un probador sencillo enciende las ocho luces, pero hay señales que viajan por hilos que no están trenzados entre sí. El enlace será lento o inestable.';
    if ((this.is([B, A]) || this.is([A, B]))) return 'Es un cable cruzado. Antes se usaba para unir dos computadoras sin un switch. Los puertos actuales lo detectan y se adaptan, así que suele funcionar.';
    return 'Lo que sale por un contacto llega a otro. Según cuáles sean, la conexión baja de velocidad o directamente no se establece.';
  });
}
