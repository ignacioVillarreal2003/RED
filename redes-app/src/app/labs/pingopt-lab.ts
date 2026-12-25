import { Component, computed, signal } from '@angular/core';

const D = [{ n: 'La puerta de enlace', a: '10.10.10.1', ip: '10.10.10.1', t: [1, 1, 1, 1], ttl: 64 }, { n: 'www.cisco.com', a: 'www.cisco.com', ip: '104.112.72.241', t: [25, 25, 27, 24], ttl: 53 }, { n: 'Un nombre mal escrito', a: 'www.csico.example', ip: '', t: [], ttl: 0 }, { n: 'Un equipo apagado, en otra red', a: '203.0.113.99', ip: '203.0.113.99', t: [], ttl: 0 }];
const SZ = [32, 500, 1000, 1472, 1473, 4000];
/** Armar un ping con sus opciones más útiles y leer la salida de Windows. */
@Component({
  selector: 'lab-pingopt',
  template: `<div class="lab"><div class="row" role="group" aria-label="Destino">@for (x of D; track x.a; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="k() === i" (click)="k.set(i)">{{ x.n }}</button> }</div>
    <div class="two o"><label class="field"><span><span class="lb"><b class="num">-n</b> Cantidad</span> <output>{{ n() }}</output></span><input type="range" min="1" max="6" [value]="n()" (input)="n.set(+$any($event.target).value)"></label><label class="field"><span><span class="lb"><b class="num">-l</b> Tamaño</span> <output>{{ SZ[z()] }} bytes</output></span><input type="range" min="0" max="5" [value]="z()" (input)="z.set(+$any($event.target).value)"></label></div>
    <label class="check"><input type="checkbox" [checked]="f()" (change)="f.set(!f())"><span><b class="num">-f</b> no fragmentar</span></label>
    <pre tabindex="0" aria-label="Salida de ping">{{ out() }}</pre>
    <p class="say" aria-live="polite"><strong [class.bad]="msg()[2]">{{ msg()[0] }}</strong> {{ msg()[1] }}</p></div>`,
  styles: `.lb{display:inline!important}.o{margin:1rem 0 .6rem}pre{background:var(--bg);border-radius:10px;padding:1rem;margin:1rem 0!important;font:500 .84rem/1.6 var(--mono);white-space:pre-wrap;overflow-wrap:anywhere;min-height:19rem}.say .bad{color:var(--bad)}@media(max-width:700px){.o{grid-template-columns:minmax(0,1fr)}}`,
})
export class PingoptLab {
  protected readonly D = D; protected readonly SZ = SZ;
  protected readonly k = signal(0);
  protected readonly n = signal(4);
  protected readonly z = signal(0);
  protected readonly f = signal(false);
  private readonly big = computed(() => this.f() && SZ[this.z()] > 1472);
  protected readonly out = computed(() => {
    const d = D[this.k()], n = this.n(), s = SZ[this.z()];
    const cmd = `C:\\> ping${n !== 4 ? ' -n ' + n : ''}${s !== 32 ? ' -l ' + s : ''}${this.f() ? ' -f' : ''} ${d.a}\n\n`;
    if (!d.ip) return cmd + `La solicitud de ping no pudo encontrar el host ${d.a}.\nCompruebe el nombre y vuelva a intentarlo.`;
    const ok = d.t.length && !this.big(), ts = Array.from({ length: n }, (_, i) => d.t[i % 4]);
    const line = (i: number) => this.big() ? 'Es necesario fragmentar el paquete pero se especificó DF.' : ok ? `Respuesta desde ${d.ip}: bytes=${s} tiempo=${ts[i]}ms TTL=${d.ttl}` : 'Tiempo de espera agotado para esta solicitud.';
    return cmd + `Haciendo ping a ${d.a === d.ip ? d.ip : 'e2867.dsca.akamaiedge.net [' + d.ip + ']'} con ${s} bytes de datos:\n` + ts.map((_, i) => line(i)).join('\n') + `\n\nPaquetes: enviados = ${n}, recibidos = ${ok ? n : 0}, perdidos = ${ok ? 0 : n} (${ok ? 0 : 100}% perdidos)` + (ok ? `\nMínimo = ${Math.min(...ts)}ms, Máximo = ${Math.max(...ts)}ms, Media = ${Math.floor(ts.reduce((a, b) => a + b) / n)}ms` : '');
  });
  protected readonly msg = computed<[string, string, boolean]>(() => {
    const k = this.k();
    if (k === 2) return ['Ni siquiera se envió un eco.', 'Falló el paso anterior, la consulta a DNS. No dice nada sobre la conexión.', true];
    if (this.big()) return ['No cabe.', 'Los datos más 28 bytes de encabezados superan los 1500 que admite Ethernet. Con -f, nadie puede dividir el paquete.', true];
    if (k === 3) return ['Silencio.', 'Puede estar apagado, no existir o tener un firewall que descarta los pings. Desde aquí se ve igual.', true];
    return k === 0 ? ['La red local funciona.', 'Un milisegundo es normal con el router. Si ves tiempos altos o pérdidas aquí, busca el problema en el Wi-Fi o en el cable.', false] : ['Hay camino hasta Internet, y DNS también funciona.', 'El nombre se tradujo antes de enviar. El TTL llegó en 53: si salió en 64, pasó por 11 routers.', false];
  });
}
