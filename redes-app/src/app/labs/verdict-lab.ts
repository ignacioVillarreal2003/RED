import { Component, computed, signal } from '@angular/core';

const Q = [{ q: 'Ping a la puerta de enlace', c: 'ping 10.10.10.1' }, { q: 'Ping a una dirección de Internet', c: 'ping 104.112.72.241' }, { q: 'Ping a un nombre', c: 'ping www.cisco.com' }, { q: 'La página o el programa', c: 'https://www.cisco.com' }];
/** Interpreta cualquier combinación de resultados. Sirve para un caso real. */
@Component({
  selector: 'lab-verdict',
  template: `<div class="lab"><ul>@for (x of Q; track x.c; let i = $index) { <li><div><b>{{ x.q }}</b><span class="num">{{ x.c }}</span></div><div class="row" role="group" [attr.aria-label]="x.q"><button class="btn" type="button" [attr.aria-pressed]="r()[i]" (click)="put(i, true)">Funciona</button><button class="btn" type="button" [attr.aria-pressed]="!r()[i]" (click)="put(i, false)">Falla</button></div></li> }</ul>
    <div class="v" aria-live="polite"><p class="w">Dónde buscar: <strong>{{ v()[0] }}</strong></p><p>{{ v()[1] }}</p><p class="n"><b>Paso siguiente.</b> {{ v()[2] }}</p></div></div>`,
  styles: `ul{list-style:none;padding:0!important;margin:0!important;display:grid;gap:.45rem}li{margin:0!important;padding:.6rem .8rem!important;background:var(--bg);border-radius:10px;display:flex;flex-wrap:wrap;gap:.5rem 1rem;justify-content:space-between;align-items:center}li::before{content:none!important}li>div:first-child{display:grid;line-height:1.4;min-width:0}li span{font-size:.84rem;color:var(--ink-2);overflow-wrap:anywhere}.v{border:2px solid var(--acc);border-radius:12px;padding:1rem;margin-top:1.1rem;min-height:11rem}.v p{margin:0 0 .5rem!important}.v .n{margin:0!important}.w{font-size:1.1rem}.w strong{color:var(--acc)}`,
})
export class VerdictLab {
  protected readonly Q = Q;
  protected readonly r = signal([true, true, false, false]);
  protected put(i: number, v: boolean) { this.r.update(a => a.map((x, j) => (j === i ? v : x))); }
  protected readonly v = computed(() => {
    const [g, i, n, a] = this.r();
    if (a) return g && i && n ? ['en ningún lado', 'Todo funciona. Si el problema va y viene, repite el ping con -t durante unos minutos y busca pérdidas.', 'Averigua a quién más le ocurre y a qué hora.'] : !g && !i && !n ? ['los pings están bloqueados', 'La página abre, así que hay red, salida y DNS. Algo descarta los pings, quizá el firewall de tu equipo o el de la red.', 'Ninguno, si todo lo demás anda. No uses ping para diagnosticar esta red.'] : ['un equipo que no contesta pings', 'La página abre, así que la conexión funciona. El que falla puede tener un firewall que los descarta.', 'Ninguno. Es un ejemplo de por qué un ping fallido no alcanza para sacar conclusiones.'];
    if (g && i && n) return ['la aplicación', 'Hay camino y el nombre se traduce. El equipo contesta, pero el servicio no.', 'Prueba con otro navegador o desde otro equipo. Si también falla, avisa a quien administra el sitio.'];
    if (n && !i) return ['resultados que no encajan', 'Si el nombre contesta, hay salida a Internet. Tal vez esa dirección en particular no responda pings.', 'Repite la prueba con otra dirección.'];
    if (i && !n) return ['DNS', g ? 'Llegas a Internet por dirección y no por nombre. Falta quien traduzca.' : 'Llegas a Internet, aunque el router no conteste pings. Lo que falla es la traducción del nombre.', 'Usa nslookup, y mira con ipconfig /all qué servidor DNS tienes.'];
    if (n) return ['el servicio, y un router que no contesta pings', 'Llegas a Internet, así que el router está trabajando.', 'Prueba la aplicación desde otro equipo.'];
    return g ? ['más allá del router', 'Tu red local funciona. Es el caso de Kishori: puede ser el proveedor, el módem o la conexión del router con él.', 'Usa tracert para ver hasta dónde llega. Después reinicia el módem o llama al proveedor.'] : ['tu red local', 'No llegas ni al router. Todavía no tiene sentido mirar más lejos.', 'Revisa la luz de enlace o el Wi-Fi, y después ipconfig.'];
  });
}
