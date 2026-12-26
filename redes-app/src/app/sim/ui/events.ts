import { Component, computed, input } from '@angular/core';
import { macIos } from '../engine/addr';
import { Ev, icmpName, short } from '../engine/model';
import { PROTOS, Session, protoColor } from './session';

/** Lista de tramas y ventana de inspección, con las capas del paquete y lo que decidió cada equipo. */
@Component({
  selector: 'sim-events',
  template: `
    <div class="bar">
      <div class="row">
        @if (s().mode() === 'sim') {
          <button class="btn pri" type="button" (click)="s().playing.set(false); s().step()">Avanzar un paso</button>
          <button class="btn" type="button" [attr.aria-pressed]="s().playing()" (click)="s().playing.set(!s().playing())">{{ s().playing() ? 'Pausar' : 'Reproducir' }}</button>
          <label class="sp">Ritmo<input type="range" min="0.5" max="4" step="0.5" [value]="s().speed()" (input)="s().speed.set(+$any($event.target).value)"></label>
        } @else { <button class="btn pri" type="button" (click)="s().setMode('sim')">Detener el tiempo y seguir los paquetes</button> }
        <button class="btn" type="button" (click)="s().clearEvents()">Vaciar la lista</button>
      </div>
      <div class="chips" role="group" aria-label="Protocolos visibles">@for (p of PROTOS; track p) { <button type="button" [attr.aria-pressed]="!s().hidden().has(p)" (click)="s().toggleProto(p)">{{ p }}</button> }</div>
    </div>
    <div class="two">
      <div class="list" tabindex="0"><table><thead><tr><th>Segundo</th><th>De</th><th>A</th><th>Tipo</th><th>Mensaje</th></tr></thead><tbody>
        @for (e of rows(); track e.id) { <tr [class.on]="s().ev()?.id === e.id" [class.bad]="e.drop" (click)="s().ev.set(e)"><td>{{ time(e.t) }}</td><td>{{ e.from === e.to ? 'origen' : name(e.from) }}</td><td><button type="button" (click)="s().ev.set(e)">{{ name(e.to) }}</button></td><td><i [style.background]="color(e.proto)"></i>{{ e.proto }}</td><td>{{ e.info }}</td></tr> }
      </tbody></table>@if (!rows().length) { <p class="no">Todavía no hay tráfico. Haz un ping, abre una página o pide una dirección por DHCP.</p> }</div>
      <div class="pdu" tabindex="0">@if (s().ev(); as e) {
        <h3>{{ e.proto }} en {{ name(e.to) }}</h3>
        @if (e.notes.length) { <ol>@for (n of e.notes; track $index) { <li [class.bad]="e.drop && $last">{{ n }}</li> }</ol> } @else { <p>El equipo la recibe sin hacer nada más con ella.</p> }
        @for (l of layers(e); track l.t) { <h4>{{ l.t }}</h4><dl>@for (f of l.f; track f[0]) { <div><dt>{{ f[0] }}</dt><dd>{{ f[1] }}</dd></div> }</dl> }
      } @else { <p class="no">Elige una fila para ver el contenido del paquete y qué decidió el equipo que lo recibió.</p> }</div>
    </div>`,
  styles: `:host{display:grid;grid-template-rows:auto minmax(0,1fr);height:100%;font-size:.9rem}.bar{display:flex;flex-wrap:wrap;gap:.4rem 1rem;padding:.5rem .8rem;border-bottom:1px solid var(--line);align-items:center}.row{gap:.4rem .6rem}.btn{min-height:34px;padding:.25rem .7rem}.sp{display:flex;align-items:center;gap:.4rem}.sp input{width:80px}
    .chips{display:flex;flex-wrap:wrap;gap:.25rem}.chips button{border:1px solid var(--line);background:none;border-radius:6px;padding:.15rem .45rem;font:500 .78rem var(--mono);color:var(--ink-2);opacity:.6}.chips button[aria-pressed=true]{color:var(--ink);background:var(--soft);opacity:1}
    .two{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:0;min-height:0}.list,.pdu{overflow:auto;min-height:0}.list{border-right:1px solid var(--line)}.pdu{padding:.7rem 1rem 1.2rem}
    table{border-collapse:collapse;width:100%;font-size:.85rem}th{position:sticky;top:0;background:var(--bg);text-align:left;font-weight:500;color:var(--ink-2);padding:.35rem .6rem;border-bottom:1px solid var(--line)}td{padding:.28rem .6rem;border-bottom:1px solid var(--line);vertical-align:top}td:nth-child(4){white-space:nowrap}td:first-child{font-family:var(--mono);white-space:nowrap}tbody tr{cursor:pointer}tbody tr:hover{background:var(--soft)}tr.on{background:color-mix(in oklab,var(--p1) 13%,var(--bg))}tr.bad td{color:var(--bad)}td button{border:0;background:none;padding:0;font:inherit;color:inherit}td i{display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:.35rem}
    h3{margin:0 0 .4rem;font-size:1rem}h4{margin:.9rem 0 .25rem;font-size:.88rem;color:var(--ink-2)}ol{margin:0;padding-left:1.2rem}li{margin:.15rem 0}li.bad{color:var(--bad);font-weight:600}dl{margin:0;font:500 .82rem/1.55 var(--mono)}dl div{display:flex;gap:.7rem}dt{color:var(--ink-2);min-width:8.500rem}dd{margin:0;overflow-wrap:anywhere}.no{color:var(--ink-2);padding:.6rem .8rem;margin:0}
    @media(max-width:900px){.two{grid-template-columns:1fr;grid-template-rows:1fr 1fr}.list{border-right:0;border-bottom:1px solid var(--line)}}`,
})
export class Events {
  readonly s = input.required<Session>();
  protected readonly PROTOS = PROTOS; protected readonly color = protoColor;
  protected readonly rows = computed(() => [...this.s().events()].reverse());
  protected name(id: string) { return this.s().dev(id)?.g.name ?? '—'; }
  protected time(t: number) { return (t / 1000).toFixed(6); }
  protected layers(e: Ev): { t: string; f: [string, string][] }[] {
    const o: { t: string; f: [string, string][] }[] = [], f = e.f;
    if (f.src) o.push({ t: 'Capa 2, Ethernet', f: [['MAC de origen', macIos(f.src)], ['MAC de destino', f.dst === 'ffffffffffff' ? 'ffff.ffff.ffff (todos)' : macIos(f.dst)], ...(f.vlan ? [['Etiqueta 802.1Q', 'VLAN ' + f.vlan] as [string, string]] : []), ['Tamaño', f.size + ' bytes'], ...(e.inn ? [['Entra por', short(e.inn)] as [string, string]] : [])] });
    else if (e.from !== e.to) o.push({ t: 'Capa 2, HDLC serial', f: [['Direcciones', 'no usa MAC: el enlace es punto a punto'], ['Tamaño', f.size + ' bytes'], ['Entra por', short(e.inn)]] });
    if (f.arp) o.push({ t: 'ARP', f: [['Operación', f.arp.op === 1 ? '1, pregunta' : '2, respuesta'], ['IP que envía', f.arp.sip], ['MAC que envía', macIos(f.arp.smac)], ['IP buscada', f.arp.tip], ['MAC buscada', f.arp.op === 1 ? 'desconocida' : macIos(f.arp.tmac)]] });
    const p = f.ip; if (!p) return o;
    o.push({ t: `Capa 3, IPv${p.v}`, f: [['Origen', p.src || 'se elige al salir'], ['Destino', p.dst], [p.v === 4 ? 'TTL' : 'Límite de saltos', '' + p.ttl], ['Tamaño', p.size + ' bytes'], ...(p.v === 4 ? [['Identificación', '' + p.id], ['Marcas', [p.df ? 'DF' : '', p.mf ? 'MF' : ''].filter(Boolean).join(', ') || 'ninguna'], ...(p.off || p.mf ? [['Desplazamiento', '' + (p.off ?? 0)]] : [])] as [string, string][] : [])] });
    const b = p.b; if (p.off) return o;
    if (b.k === 'icmp') o.push({ t: p.v === 6 ? 'ICMPv6' : 'ICMP', f: [['Tipo', icmpName(b.type)], ...(b.id !== undefined ? [['Identificador', '' + b.id] as [string, string]] : []), ...(b.code ? [['Motivo', ({ net: 'red sin ruta', host: 'el equipo no responde', port: 'puerto cerrado', admin: 'prohibido por una lista', frag: 'hay que fragmentar' } as Record<string, string>)[b.code] ?? b.code] as [string, string]] : []), ...(b.target ? [['Dirección buscada', b.target] as [string, string]] : []), ...(b.pre ? [['Prefijos', b.pre.map(x => `${x.a}/${x.len}`).join(', ') || 'ninguno'] as [string, string]] : [])] });
    if (b.k === 'tcp') o.push({ t: 'Capa 4, TCP', f: [['Puerto de origen', '' + b.sp], ['Puerto de destino', '' + b.dp], ['Secuencia', '' + b.seq], ['Confirma hasta', '' + b.ack], ['Señales', b.fl], ['Datos', b.len + ' bytes']] }, ...(b.len ? [{ t: `Capa 7, ${b.app}`, f: [['Contenido', b.app === 'SSH' || b.app === 'HTTPS' ? 'cifrado: no se puede leer' : JSON.stringify(b.d.slice(0, 160)).slice(1, -1) + (b.d.length > 160 ? '…' : '')]] as [string, string][] }] : []));
    if (b.k === 'udp') o.push({ t: 'Capa 4, UDP', f: [['Puerto de origen', '' + b.sp], ['Puerto de destino', '' + b.dp]] }, { t: `Capa 7, ${b.app}`, f: this.app(b.app, b.d) });
    if (b.k === 'ospf') o.push({ t: 'OSPF', f: [['Tipo', b.type === 'hello' ? 'Saludo' : 'Actualización de enlaces'], ['Router', b.rid], ['Área', '' + b.area], ...(b.type === 'hello' ? [['Vecinos vistos', b.d.seen.join(', ') || 'ninguno']] : b.d.map((l: any) => ['Mapa de ' + l.rid, l.links.map((x: any) => (x.net ? `${x.net}/${x.len}` : `router ${x.rid}`) + ` costo ${x.c}`).join('; ')])) as [string, string][]] });
    return o;
  }
  private app(a: string, d: any): [string, string][] {
    if (a === 'DHCP') return ([['Mensaje', d.op], ['Cliente', macIos(d.mac)], ['Dirección', d.yi], ['Máscara', d.len ? '/' + d.len : ''], ['Puerta de enlace', d.gw], ['DNS', d.dns], ['Servidor', d.srv], ['Relay', d.gi]] as [string, string][]).filter(x => x[1]);
    if (a === 'DNS') return [['Pregunta', `${d.q} (${d.t})`], ...(d.ans === undefined ? [] : [['Respuesta', d.ans ?? 'no existe'] as [string, string]])];
    if (a === 'RIP') return d.map((r: any) => [`${r.net}/${r.len}`, r.m >= 16 ? 'inalcanzable (16)' : `${r.m} saltos`]);
    return [['Contenido', 'prueba de traza']];
  }
}
