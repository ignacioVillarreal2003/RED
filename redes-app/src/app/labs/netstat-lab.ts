import { Component, computed, signal } from '@angular/core';

interface R { t: string; l: string; f: [string, string]; s: string; pid: number; d: string; a?: boolean }
const L = '192.168.1.124';
const R: R[] = [
  { t: 'TCP', l: '0.0.0.0:445', f: ['0.0.0.0:0', '0.0.0.0:0'], s: 'LISTENING', pid: 4, a: true, d: 'Está a la escucha: espera que otro equipo se conecte. El 445 es el de las carpetas compartidas de Windows. Todavía no hay ninguna conexión.' },
  { t: 'TCP', l: L + ':3126', f: ['192.168.0.2:netbios-ssn', '192.168.0.2:139'], s: 'ESTABLISHED', pid: 4, d: 'Conexión abierta con un equipo de dirección privada. El 139 se usa para compartir archivos.' },
  { t: 'TCP', l: L + ':3158', f: ['207.138.126.152:http', '207.138.126.152:80'], s: 'ESTABLISHED', pid: 5120, d: 'Una página web. No apareció un nombre para esa dirección, y eso por sí solo no es sospechoso.' },
  { t: 'TCP', l: L + ':3166', f: ['www.cisco.com:http', '203.0.113.80:80'], s: 'ESTABLISHED', pid: 5120, d: 'Otra página web, abierta por el mismo proceso. Aquí sí se encontró un nombre.' },
  { t: 'TCP', l: L + ':3170', f: ['198.51.100.9:https', '198.51.100.9:443'], s: 'TIME_WAIT', pid: 0, d: 'La conexión ya se cerró. El sistema la conserva un rato por si llega algún segmento atrasado.' },
  { t: 'UDP', l: '0.0.0.0:68', f: ['*:*', '*:*'], s: '', pid: 1180, a: true, d: 'El cliente DHCP. No tiene estado porque UDP no abre conexiones.' },
];
/** La salida de netstat con sus opciones más útiles. */
@Component({
  selector: 'lab-netstat',
  template: `<div class="lab"><p class="cmd num">C:\\&gt; netstat{{ opt() }}</p>
    <div class="row"><label class="check"><input type="checkbox" [checked]="a()" (change)="a.set(!a())"><span><b class="num">-a</b> todo, también lo que escucha</span></label><label class="check"><input type="checkbox" [checked]="n()" (change)="n.set(!n())"><span><b class="num">-n</b> números en lugar de nombres</span></label><label class="check"><input type="checkbox" [checked]="o()" (change)="o.set(!o())"><span><b class="num">-o</b> número de proceso</span></label></div>
    <ul role="group" aria-label="Conexiones">@for (r of rows(); track r.l) { <li><button type="button" class="num" [attr.aria-pressed]="sel() === r.l" (click)="sel.set(r.l)"><span>{{ r.t }}</span><span>{{ r.l }}</span><span>{{ r.f[n() ? 1 : 0] }}</span><span>{{ r.s }}{{ o() ? ' ' + r.pid : '' }}</span></button></li> }</ul>
    <p class="say" aria-live="polite">@if (cur(); as c) { <strong>{{ c.l }}.</strong> {{ c.d }} } @else { Selecciona una línea para entenderla. }</p></div>`,
  styles: `.cmd{background:var(--bg);border-radius:8px;padding:.6rem .9rem;margin:0 0 .9rem!important;font-weight:650}ul{list-style:none;padding:0!important;margin:1rem 0!important;display:grid;gap:.35rem}li{margin:0!important;padding:0!important}li::before{content:none!important}li button{width:100%;display:grid;grid-template-columns:2.6rem minmax(0,1.3fr) minmax(0,1.6fr) minmax(0,1.1fr);gap:.2rem .7rem;text-align:left;border:2px solid var(--line);background:var(--bg);border-radius:8px;padding:.5rem .7rem;font-size:.83rem;min-height:44px;align-items:center}li button:hover{border-color:var(--ink-2)}li [aria-pressed='true']{border-color:var(--acc);background:var(--tint)}li span{overflow-wrap:anywhere}@media(max-width:760px){li button{grid-template-columns:2.6rem minmax(0,1fr)}li span:nth-child(n+3){grid-column:2}}`,
})
export class NetstatLab {
  protected readonly a = signal(false);
  protected readonly n = signal(false);
  protected readonly o = signal(false);
  protected readonly sel = signal('');
  protected readonly opt = computed(() => { const s = (this.a() ? 'a' : '') + (this.n() ? 'n' : '') + (this.o() ? 'o' : ''); return s ? ' -' + s : ''; });
  protected readonly rows = computed(() => R.filter(r => this.a() || !r.a));
  protected readonly cur = computed(() => this.rows().find(r => r.l === this.sel()));
}
