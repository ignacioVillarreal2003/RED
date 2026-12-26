import { Component, computed, signal } from '@angular/core';

/** Líneas de configuración para `n` routers con una red local cada uno. `add`: las que exige sumar otro. */
export const work = (n: number) => [
  { n: 'Una ruta por cada red', all: n * (n - 1), add: 2 * n, hit: n + 1, x: 'Sirve con cualquier topología.' },
  { n: 'Estrella con rutas predeterminadas', all: 2 * (n - 1), add: 2, hit: 2, x: 'Solo si cada sucursal tiene una única salida.' },
  { n: 'OSPF', all: 2 * n, add: 2, hit: 1, x: 'Sirve con cualquier topología y busca otro camino si uno cae.' },
];
/** Cuánto se escribe con rutas estáticas y con un protocolo. */
@Component({
  selector: 'lab-chore',
  template: `<div class="lab"><label class="field"><span>Routers en la empresa <output>{{ n() }}</output></span><input type="range" min="2" max="30" [value]="n()" (input)="n.set(+$any($event.target).value)"></label>
    @for (w of ws(); track w.n) { <div class="w"><p><b>{{ w.n }}</b><span class="num">{{ w.all }} líneas</span></p><div class="bar"><i [style.width.%]="(100 * w.all) / max()"></i></div><small>{{ w.x }} Al sumar un router: {{ w.add }} líneas, en {{ w.hit }} {{ w.hit === 1 ? 'equipo' : 'equipos' }}.</small></div> }
    <p class="say" aria-live="polite">{{ msg() }}</p></div>`,
  styles: `.w{margin-top:1.2rem}.w p{display:flex;justify-content:space-between;gap:1rem}.bar{height:16px;border-radius:5px;background:var(--bg);margin:.35rem 0;overflow:hidden}.bar i{display:block;height:100%;min-width:3px;background:var(--p1);border-radius:5px;transition:width .2s}.w:nth-of-type(2) i{background:var(--p3)}.w:nth-of-type(3) i{background:var(--p2)}small{color:var(--ink-2);font-size:.95rem}`,
})
export class ChoreLab {
  protected readonly n = signal(3);
  protected readonly ws = computed(() => work(this.n()));
  protected readonly max = computed(() => Math.max(...this.ws().map(w => w.all)));
  protected readonly msg = computed(() => {
    const n = this.n();
    if (n < 4) return 'Con dos o tres routers, las rutas a mano son razonables: se escriben una vez y se entienden de un vistazo.';
    if (n < 10) return `Con ${n} routers, las rutas completas ya son ${n * (n - 1)}, y cada red nueva obliga a entrar en todos. Un solo olvido deja una red a medias.`;
    return `Son ${n * (n - 1)} rutas a mano. Crecen con el cuadrado de la cantidad de routers. OSPF crece en línea recta, y por eso las redes grandes usan un protocolo.`;
  });
}
