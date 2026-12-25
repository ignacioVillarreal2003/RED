import { Component, computed, signal } from '@angular/core';

const K: Record<number, [string, string, string]> = { 20: ['FTP, datos', 'TCP', 'Transfiere el contenido de los archivos'], 21: ['FTP, control', 'TCP', 'Recibe las órdenes: entrar, listar, descargar'], 22: ['SSH', 'TCP', 'Control remoto cifrado'], 23: ['Telnet', 'TCP', 'Control remoto sin cifrar. No conviene usarlo'], 25: ['SMTP', 'TCP', 'Envía correo de un servidor a otro'], 53: ['DNS', 'UDP y TCP', 'Traduce nombres a direcciones IP'], 67: ['DHCP, servidor', 'UDP', 'Recibe los pedidos de dirección'], 68: ['DHCP, cliente', 'UDP', 'Recibe las respuestas del servidor DHCP'], 69: ['TFTP', 'UDP', 'Transferencia de archivos muy simple'], 80: ['HTTP', 'TCP', 'Páginas web sin cifrar'], 110: ['POP3', 'TCP', 'Descarga el correo'], 143: ['IMAP', 'TCP', 'Lee el correo sin sacarlo del servidor'], 161: ['SNMP', 'UDP', 'Supervisa equipos de red'], 443: ['HTTPS', 'TCP', 'Páginas web cifradas. HTTP/3 usa este mismo número con UDP'] };
const C = [{ n: 'Conocidos', a: 1, b: 1023, d: 'Es un puerto de destino habitual. Lo escuchan los servidores.' }, { n: 'Registrados', a: 1024, b: 49151, d: 'Lo puede haber registrado una organización para su aplicación. También sirve como puerto de origen.' }, { n: 'Privados', a: 49152, b: 65535, d: 'Suele ser un puerto de origen, elegido al azar por un cliente. Cualquier programa puede usarlo.' }];
/** Buscador de puertos: categoría y servicio. */
@Component({
  selector: 'lab-portnum',
  template: `<div class="lab"><label class="field in"><span>Número de puerto</span><input class="num" type="text" inputmode="numeric" autocomplete="off" maxlength="5" [value]="v()" (input)="v.set($any($event.target).value)"></label>
    <div class="row" role="group" aria-label="Puertos de la tabla del curso">@for (p of P; track p) { <button class="btn num" type="button" [attr.aria-pressed]="v() === '' + p" (click)="v.set('' + p)">{{ p }}</button> }</div>
    <ul>@for (c of C; track c.n; let i = $index) { <li [class.on]="cat() === i"><b>{{ c.n }}</b><span class="num">{{ c.a }} a {{ c.b }}</span></li> }</ul>
    <p class="say" aria-live="polite"><strong [class.bad]="cat() < 0">{{ msg()[0] }}</strong> {{ msg()[1] }}</p></div>`,
  styles: `.in{max-width:19rem;margin-bottom:.9rem}ul{list-style:none;padding:0!important;margin:1.1rem 0!important;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.5rem}li{margin:0!important;padding:.7rem .8rem!important;border:2px solid var(--line);background:var(--bg);border-radius:10px;display:grid;line-height:1.4}li::before{content:none!important}li span{font-size:.88rem;color:var(--ink-2)}.on{border-color:var(--acc);background:var(--tint)}.on b{color:var(--acc)}.say .bad{color:var(--bad)}@media(max-width:560px){ul{grid-template-columns:minmax(0,1fr)}}`,
})
export class PortnumLab {
  protected readonly C = C; protected readonly P = Object.keys(K).map(Number);
  protected readonly v = signal('443');
  private readonly n = computed(() => (/^\d{1,5}$/.test(this.v().trim()) ? +this.v() : -1));
  protected readonly cat = computed(() => C.findIndex(c => this.n() >= c.a && this.n() <= c.b));
  protected readonly msg = computed<[string, string]>(() => {
    const n = this.n(), c = C[this.cat()], k = K[n];
    if (n < 0) return ['Escribe un número.', 'Los puertos van del 1 al 65 535.'];
    if (n === 0) return ['El 0 está reservado.', 'No se usa como puerto de una conexión.'];
    if (!c) return ['Ese puerto no existe.', 'El campo tiene 16 bits, así que el máximo es 65 535.'];
    return k ? [`${k[0]}, por ${k[1]}.`, `${k[2]}.`] : [c.n === 'Conocidos' ? 'Un puerto conocido.' : c.n === 'Registrados' ? 'Un puerto registrado.' : 'Un puerto privado.', c.d];
  });
}
