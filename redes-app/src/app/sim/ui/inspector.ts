import { Component, computed, input, output, signal } from '@angular/core';
import { Icon } from '../../ui/icons';
import { canon, hostProblem, lenMask, maskLen } from '../engine/addr';
import { CABLES, Dev, Iface, Pool, SPEC, short } from '../engine/model';
import { configure } from '../engine/ios';
import { setHost } from '../engine/host';
import { a4, a6 } from '../engine/ip';
import { Web, fetchUrl } from '../engine/services';
import { Session } from './session';

/** Propiedades de lo que está seleccionado. Los formularios de routers y switches ejecutan las mismas órdenes que la terminal. */
@Component({
  selector: 'sim-inspector', imports: [Icon], styleUrl: './forms.css', host: { '(keydown.enter)': 'enter($event)' },
  template: `
  @if (s().selDev(); as d) {
    <div class="head"><app-icon [name]="SPEC[d.kind].icon" [size]="34" /><div><h2>{{ d.g.name }}</h2><p class="mut">{{ SPEC[d.kind].label }}@if (!d.on) { , apagado }</p></div></div>
    <div class="row">
      @if (SPEC[d.kind].ios || SPEC[d.kind].host) { <button class="btn pri" type="button" (click)="s().openTerm(d.id); terminal.emit()">Abrir terminal</button> }
      <button class="btn" type="button" (click)="s().power(d)">{{ d.on ? 'Apagar' : 'Encender' }}</button><button class="btn dan" type="button" (click)="s().remove()">Eliminar</button>
    </div>
    @if (SPEC[d.kind].ios && !d.startup) { <p class="mut">La configuración no está guardada en el equipo. Si lo apagas, se pierde. Se guarda con <code>copy running-config startup-config</code>.</p> }
    @if (note(); as n) { <p [class.bad]="n.bad" [class.ok]="!n.bad" role="status">{{ n.text }}</p> }
    @for (k of [d.id]; track k) {
    <h3>Nombre</h3>
    <div class="row"><input #nm type="text" [value]="d.g.name" aria-label="Nombre del equipo" maxlength="24" style="flex:1;width:auto"><button class="btn" type="button" (click)="rename(d, nm.value)">Cambiar</button></div>

    @if (SPEC[d.kind].ios) {
      @if (SPEC[d.kind].sw) {
        <h3>VLAN</h3>
        <ul class="rec">@for (v of vlans(d); track v[0]) { <li>{{ v[0] }} · {{ v[1] }}@if (v[0] !== '1') { <button class="lk" type="button" (click)="cli(d, 'no vlan ' + v[0])">Quitar</button> }</li> }</ul>
        <div class="row"><input #vi type="number" min="2" max="4094" placeholder="Número" aria-label="Número de VLAN" style="width:6.500rem"><input #vn type="text" placeholder="Nombre" aria-label="Nombre de la VLAN" style="flex:1;width:auto"><button class="btn" type="button" (click)="cli(d, 'vlan ' + vi.value + (vn.value ? '\\n name ' + vn.value : ''))">Agregar</button></div>
      }
      <h3>Interfaces</h3>
      @for (i of d.ifs; track i.n) {
        <details><summary><i class="dot" [class]="cls(i)"></i><b>{{ short(i.n) }}</b><span>{{ sum(i) }}</span></summary><div class="in stack">
          @if (i.rt?.why && !i.rt?.up) { <p class="mut">{{ i.rt?.why }}</p> }
          <label class="check"><input type="checkbox" [checked]="i.on" (change)="cli(d, 'interface ' + i.n + '\\n ' + (i.on ? 'shutdown' : 'no shutdown'))"> Interfaz activada</label>
          @if (i.sw) {
            <div class="g2"><label class="f">Modo<select #md [value]="i.mode" (change)="cli(d, 'interface ' + i.n + '\\n switchport mode ' + md.value)">@for (m of MODES; track m[0]) { <option [value]="m[0]" [selected]="m[0] === i.mode">{{ m[1] }}</option> }</select></label>
              <label class="f">VLAN de acceso<select #av (change)="cli(d, 'interface ' + i.n + '\\n switchport access vlan ' + av.value)">@for (v of vlans(d); track v[0]) { <option [value]="v[0]" [selected]="+v[0] === i.vlan">{{ v[0] }} {{ v[1] }}</option> }</select></label></div>
            @if (i.rt?.trunk) { <label class="f">VLAN permitidas en el troncal<input data-solo #al class="m" type="text" [value]="i.allow ?? '1-4094'" (change)="cli(d, 'interface ' + i.n + '\\n switchport trunk allowed vlan ' + al.value)"></label> }
          } @else {
            <div class="g2"><label class="f">Dirección IPv4<input #ip class="m" type="text" [value]="i.ip ?? ''" placeholder="sin asignar"></label><label class="f">Máscara<input #mk class="m" type="text" [value]="i.len === undefined ? '255.255.255.0' : lenMask(i.len)"></label></div>
            <div class="row"><button class="btn" type="button" (click)="cli(d, 'interface ' + i.n + '\\n ' + (ip.value.trim() ? 'ip address ' + ip.value.trim() + ' ' + mask(mk.value) : 'no ip address'))">Aplicar</button></div>
          }
        </div></details>
      }
      <p class="mut">Rutas, listas de acceso, NAT, DHCP y seguridad se configuran por terminal.</p>
      @if (eq()) { <h3>Órdenes equivalentes</h3><pre class="eq">{{ eq() }}</pre> }
    }

    @if (SPEC[d.kind].host) {
      @if (wlan(d); as w) {
        <h3>Wi-Fi</h3><div class="g2"><label class="f">Red<input #ss type="text" [value]="w.wifi!.ssid" [attr.list]="'nets'"></label><label class="f">Clave<input #wp type="text" [value]="w.wifi!.pass"></label></div>
        <datalist id="nets">@for (n of ssids(); track n) { <option [value]="n"></option> }</datalist>
        <div class="row" style="margin-top:.5rem"><button class="btn" type="button" (click)="set(d, 'wifi ' + (ss.value.trim() || 'none') + ' ' + wp.value.trim())">Conectar</button><span [class]="w.rt?.up ? 'ok' : 'mut'">{{ w.rt?.up ? 'Conectado' : w.rt?.why }}</span></div>
      }
      <h3>IPv4</h3>
      @if (nics(d).length > 1) { <label class="f">Interfaz<select #ni (change)="nic.set(ni.value)">@for (i of nics(d); track i.n) { <option [selected]="i === cur(d)">{{ i.n }}</option> }</select></label> }
      @if (cur(d); as i) { @for (q of [i.n]; track q) {
        <label class="check"><input #dh type="checkbox" [checked]="i.dhcp" (change)="set(d, 'if ' + i.n + '\\nip ' + (dh.checked ? 'dhcp' : 'none'))"> Obtener dirección con DHCP</label>
        <div class="g2"><label class="f">Dirección<input #ip class="m" type="text" [value]="addr(i)" [disabled]="!!i.dhcp"></label><label class="f">Máscara<input #mk class="m" type="text" [value]="msk(i)" [disabled]="!!i.dhcp"></label>
          <label class="f">Puerta de enlace<input #gw class="m" type="text" [value]="i.dhcp ? i.rt?.gw ?? '' : d.g.gw ?? ''" [disabled]="!!i.dhcp"></label><label class="f">Servidor DNS<input #dn class="m" type="text" [value]="i.dhcp && i.rt?.dns ? i.rt?.dns : d.g.dns ?? ''" [disabled]="!!(i.dhcp && i.rt?.dns)"></label></div>
        <div class="row" style="margin-top:.5rem"><button class="btn" type="button" (click)="host4(d, i, ip.value, mk.value, gw.value, dn.value)">Aplicar</button></div>
        @if (i.rt?.dup) { <p class="bad">Conflicto: otro equipo de la red usa esta dirección.</p> }
        @if (i.dhcp && i.rt?.ip?.startsWith('169.254')) { <p class="bad">Ningún servidor DHCP respondió. El equipo se asignó una dirección que solo sirve en su red local.</p> }
        <details><summary><b>IPv6</b><span>{{ ip6s(i) }}</span></summary><div class="in stack"><label class="check"><input #au type="checkbox" [checked]="!!i.auto6" (change)="au.checked ? set(d, 'if ' + i.n + '\\nip6 auto') : clear6(d, i)"> Automática, con el prefijo del router</label>
          <label class="f">Dirección y prefijo<input #a6 class="m" type="text" placeholder="2001:db8:1::10/64" [value]="i.ip6?.[0] ? i.ip6![0].a + '/' + i.ip6![0].len : ''" [disabled]="!!i.auto6"></label><label class="f">Puerta de enlace<input #g6 class="m" type="text" placeholder="2001:db8:1::1" [value]="i.auto6 ? i.rt?.gw6 ?? '' : d.g.gw6 ?? ''" [disabled]="!!i.auto6"></label>
          <button class="btn" type="button" (click)="host6(d, i, a6.value, g6.value)" [disabled]="!!i.auto6">Aplicar IPv6</button></div></details>
        @if (i.t === 'eth') { <details><summary><b>Placa de red</b><span>{{ i.speed ?? 'auto' }} · {{ i.duplex ?? 'auto' }}</span></summary><div class="in g2"><label class="f">Velocidad<select #sp (change)="set(d, 'if ' + i.n + '\\nspeed ' + sp.value)">@for (o of ['auto', '10', '100']; track o) { <option [selected]="o === '' + (i.speed ?? 'auto')">{{ o }}</option> }</select></label><label class="f">Dúplex<select #du (change)="set(d, 'if ' + i.n + '\\nduplex ' + du.value)">@for (o of ['auto', 'full', 'half']; track o) { <option [selected]="o === (i.duplex ?? 'auto')">{{ o }}</option> }</select></label></div></details> }
      } }
      <h3>Navegador web</h3>
      <div class="row"><input #ur type="text" placeholder="http://servidor" aria-label="Dirección web" style="flex:1;width:auto"><button class="btn" type="button" (click)="browse(d, ur.value)">Abrir</button></div>
      @if (web(); as w) { @if (w === 'wait') { <p class="mut">Esperando respuesta. En modo de simulación, avanza los pasos.</p> } @else if (w.ok) { <div class="page">{{ w.body.length > 900 ? 'Archivo de ' + w.body.length + ' bytes' : w.body }}</div><p class="mut">{{ w.status }} · {{ w.bytes }} bytes en {{ w.ms.toFixed(1) }} ms</p> } @else { <p class="bad">Falló en el paso «{{ w.step }}». {{ w.why }}</p> } }
    }

    @if (d.kind === 'server' || d.kind === 'home') {
      @if (d.kind === 'server') {
        <h3>Servicio web</h3><label class="check"><input #wo type="checkbox" [checked]="d.g.http!.on" (change)="d.g.http!.on = wo.checked; done()"> Activo en el puerto 80</label><label class="check"><input #ws type="checkbox" [checked]="!!d.g.http!.https" (change)="set(d, 'https ' + (ws.checked ? 'on' : 'off'))"> También en el 443</label>
        <label class="f">Página<textarea #pg [value]="d.g.http!.page" (change)="d.g.http!.page = pg.value; done()"></textarea></label>
        <h3>Servicio DNS</h3><label class="check"><input #dz type="checkbox" [checked]="d.g.dnsd!.on" (change)="set(d, 'dnsd ' + (dz.checked ? 'on' : 'off'))"> Activo en el puerto 53</label>
        <ul class="rec">@for (r of d.g.dnsd!.recs; track r.n + r.t) { <li>{{ r.n }} {{ r.t }} {{ r.v }}<button class="lk" type="button" (click)="set(d, 'norec ' + r.n)">Quitar</button></li> }</ul>
        <div class="stack"><input #rn type="text" placeholder="www.ejemplo.com" aria-label="Nombre"><div class="row"><select #rt aria-label="Tipo" style="width:6.500rem"><option>A</option><option>AAAA</option><option>CNAME</option></select><input #rv class="m" type="text" placeholder="Dirección" aria-label="Valor" style="flex:1;width:auto"><button class="btn" type="button" (click)="rec(d, rn.value, rt.value, rv.value)">Agregar</button></div></div>
        <h3>Servicio FTP</h3><label class="check"><input #fo type="checkbox" [checked]="d.g.ftp!.on" (change)="d.g.ftp!.on = fo.checked; done()"> Activo en el puerto 21</label><div class="g2"><label class="f">Usuario<input data-solo #fu type="text" [value]="d.g.ftp!.user" (change)="d.g.ftp!.user = fu.value; done()"></label><label class="f">Clave<input data-solo #fp type="text" [value]="d.g.ftp!.pass" (change)="d.g.ftp!.pass = fp.value; done()"></label></div>
      } @else {
        <h3>Internet</h3><p class="mono">{{ addr(d.ifs[0]) || 'Sin dirección' }}@if (d.ifs[0].dhcp) { , por DHCP }</p>
        <h3>Red local</h3><label class="f">Dirección del router<input data-solo #ln class="m" type="text" [value]="lan(d)" (change)="set(d, 'lan ' + ln.value)"></label>
        @for (w of radios(d); track w.n) { <h3>Wi-Fi</h3><div class="g2"><label class="f">Nombre<input #ws type="text" [value]="w.wifi!.ssid"></label><label class="f">Clave<input #wp type="text" [value]="w.wifi!.pass"></label><label class="f">Canal<select #wc>@for (c of CH; track c) { <option [selected]="c === w.wifi!.ch">{{ c }}</option> }</select></label></div><button class="btn" type="button" style="margin-top:.5rem" (click)="wifi(d, ws.value, wp.value, wc.value)">Aplicar Wi-Fi</button> @if (clash(d, w)) { <p class="bad">Su canal se pisa con el de {{ clash(d, w) }}.</p> } }
        <h3>Puertos abiertos hacia adentro</h3><ul class="rec">@for (f of d.g.natStatic ?? []; track $index) { <li>{{ f.p }} {{ f.igp }} → {{ f.il }}:{{ f.ilp }}<button class="lk" type="button" (click)="set(d, 'noforward ' + f.igp)">Quitar</button></li> }</ul>
        <div class="row"><input #f1 type="number" placeholder="Puerto" aria-label="Puerto público" style="width:6rem"><input #f2 class="m" type="text" placeholder="192.168.0.10" aria-label="Equipo interno" style="flex:1;width:auto"><button class="btn" type="button" (click)="fwd(d, f1.value, f2.value)">Abrir</button></div>
      }
      <h3>Servicio DHCP</h3><label class="check"><input #ds type="checkbox" [checked]="!!d.g.dhcpd" (change)="set(d, 'dhcpd ' + (ds.checked ? 'on' : 'off'))"> Entregar direcciones</label>
      @for (p of pools(d); track p.name) { <div class="g2"><label class="f">Desde<input #p1 class="m" type="text" [value]="p.from ?? ''"></label><label class="f">Máscara<input #p2 class="m" type="text" [value]="lenMask(p.len ?? 24)"></label><label class="f">Cantidad<input #p3 type="number" min="1" [value]="p.max ?? 50"></label><label class="f">Puerta de enlace<input #p4 class="m" type="text" [value]="p.gw ?? ''"></label><label class="f">DNS<input #p5 class="m" type="text" [value]="p.dns ?? ''"></label></div><button class="btn" type="button" style="margin-top:.5rem" (click)="pool(d, p.name, p1.value, p2.value, p3.value, p4.value, p5.value)">Aplicar DHCP</button> }
    }
    @if (d.kind === 'ap') { @for (w of radios(d); track w.n) { <h3>Wi-Fi</h3><div class="g2"><label class="f">Nombre<input #ws type="text" [value]="w.wifi!.ssid"></label><label class="f">Clave<input #wp type="text" [value]="w.wifi!.pass"></label><label class="f">Canal<select #wc>@for (c of CH; track c) { <option [selected]="c === w.wifi!.ch">{{ c }}</option> }</select></label></div><button class="btn" type="button" style="margin-top:.5rem" (click)="wifi(d, ws.value, wp.value, wc.value)">Aplicar Wi-Fi</button><p class="mut">El círculo del área de trabajo muestra su alcance.</p> @if (clash(d, w)) { <p class="bad">Su canal se pisa con el de {{ clash(d, w) }}. Las tramas se repiten y la red se vuelve lenta.</p> } } }
    @if (!SPEC[d.kind].ios && !SPEC[d.kind].host && d.kind !== 'home' && d.kind !== 'ap') { <h3>Puertos</h3>@for (i of d.ifs; track i.n) { <p><i class="dot" [class]="cls(i)" style="display:inline-block"></i> {{ i.n }}</p> } <p class="mut">Este equipo no se configura: solo pasa las señales.</p> }
    }
  } @else if (s().selLink(); as l) {
    <h2>{{ cab(l.c).label }}</h2><p>{{ s().dev(l.a.d)!.g.name }} {{ short(l.a.i) }} con {{ s().dev(l.b.d)!.g.name }} {{ short(l.b.i) }}</p>
    @if (s().net.fault(l); as f) { <p class="bad">Sin enlace. {{ f }}</p> } @else { <p class="ok">El enlace funciona.</p> }
    @for (k of [l.id]; track k) { <div class="stack"><label class="f">Longitud en metros<input #le type="number" min="1" [value]="l.len ?? 5" (change)="l.len = +le.value || undefined; done()"></label>
      @if (l.c === 'straight' || l.c === 'cross') { <button class="btn" type="button" (click)="l.c = l.c === 'straight' ? 'cross' : 'straight'; done()">Cambiar a cobre {{ l.c === 'straight' ? 'cruzado' : 'directo' }}</button> }
      <button class="btn dan" type="button" (click)="s().remove()">Desconectar</button></div> }
    <p class="mut" style="margin-top:.8rem">{{ cab(l.c).hint }} Llega a {{ cab(l.c).max >= 1e6 ? 'miles de kilómetros' : cab(l.c).max + ' m' }}.</p>
  } @else { <h2>Nada seleccionado</h2><p class="mut">Toca un equipo o un cable para ver y cambiar su configuración. Con doble clic en un equipo se abre su terminal.</p> }`,
})
export class Inspector {
  readonly s = input.required<Session>();
  readonly terminal = output<void>();
  /** Intro en un campo equivale a pulsar el botón que lo aplica: el primero que le sigue. Los campos `data-solo` se aplican solos. */
  protected enter(e: Event) {
    const f = e.target as HTMLElement, host = e.currentTarget as HTMLElement;
    if (!(f instanceof HTMLInputElement) || f.type === 'checkbox' || 'solo' in f.dataset || !this.s().selDev()) return;
    [...host.querySelectorAll<HTMLButtonElement>('button.btn')].find(b => f.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING)?.click();
  }
  protected readonly SPEC = SPEC; protected cab(c: string) { return CABLES[c as keyof typeof CABLES]; } protected readonly short = short; protected readonly lenMask = lenMask;
  protected readonly MODES = [['dynamic auto', 'Automático'], ['access', 'Acceso'], ['trunk', 'Troncal']]; protected readonly CH = Array.from({ length: 13 }, (_, i) => i + 1);
  private readonly noteOf = signal<{ id: string; text: string; bad: boolean } | null>(null);
  private readonly eqOf = signal<{ id: string; text: string } | null>(null);
  private readonly webOf = signal<{ id: string; r: Web | 'wait' } | null>(null);
  protected readonly nic = signal('');
  private id() { return this.s().sel()?.id ?? ''; }
  protected readonly note = computed(() => (this.noteOf()?.id === this.id() ? this.noteOf() : null));
  protected readonly eq = computed(() => (this.eqOf()?.id === this.id() ? this.eqOf()!.text : ''));
  protected readonly web = computed(() => (this.webOf()?.id === this.id() ? this.webOf()!.r : null));
  protected done(text = 'Cambio aplicado.', bad = false) { if (bad) this.noteOf.set({ id: this.id(), text, bad }); else { this.noteOf.set(null); this.s().say(text); } this.s().net.refresh(); this.s().touch(); this.s().commit(); }
  protected cli(d: Dev, t: string) { const e = configure(this.s().net, d, t); if (e.length) this.done(e[0], true); else { this.eqOf.set({ id: d.id, text: t }); this.done(); } }
  protected set(d: Dev, t: string) { const e = setHost(this.s().net, d, t); this.done(e.length ? 'Ese dato no es válido: ' + e[0] : undefined, !!e.length); }
  protected rename(d: Dev, n: string) { n = n.trim().replace(/\s+/g, '-'); if (!/^[A-Za-z][\w-]*$/.test(n)) return this.done('Usa letras sin acentos, números y guiones, y empieza con una letra.', true); if ([...this.s().net.devs.values()].some(x => x !== d && x.g.name === n)) return this.done('Otro equipo ya usa ese nombre.', true); if (SPEC[d.kind].ios) this.cli(d, 'hostname ' + n); else { d.g.name = n; this.done(); } }
  protected mask(m: string) { return /^\/?\d{1,2}$/.test(m.trim()) ? lenMask(+m.replace('/', '')) : m.trim(); }
  protected vlans(d: Dev) { return Object.entries(d.g.vlans ?? {}); }
  protected cls(i: Iface) { return i.rt?.up ? (i.rt.blk.size ? 'blk' : 'up') : i.on ? '' : 'adm'; }
  protected sum(i: Iface) { const a = a4(i); return a ? `${a.a}/${a.len}` : i.sw ? (i.rt?.trunk ? 'troncal' : 'VLAN ' + (i.vlan ?? 1)) : i.on ? 'sin dirección' : 'desactivada'; }
  protected nics(d: Dev) { return d.ifs; }
  protected wlan(d: Dev) { return d.ifs.find(i => i.t === 'wlan'); }
  protected radios(d: Dev) { return d.ifs.filter(i => i.t === 'wlan'); }
  protected cur(d: Dev) { return d.ifs.find(i => i.n === this.nic()) ?? d.ifs.find(i => i.rt?.up) ?? d.ifs.find(i => i.dhcp || i.ip) ?? d.ifs[0]; }
  protected addr(i: Iface) { return a4(i)?.a ?? ''; }
  protected msk(i: Iface) { const a = a4(i); return a ? lenMask(a.len) : i.dhcp ? '' : '255.255.255.0'; }
  protected ip6s(i: Iface) { return a6(i).find(x => !x.a.startsWith('fe80'))?.a ?? (a6(i).length ? 'solo enlace local' : 'desactivado'); }
  protected ssids() { return [...new Set([...this.s().net.devs.values()].filter(d => !SPEC[d.kind].host).flatMap(d => d.ifs).map(i => i.wifi?.ssid).filter((x): x is string => !!x))]; }
  protected lan(d: Dev) { const v = d.ifs.find(i => i.n === 'Vlan1')!; return `${v.ip}/${v.len}`; }
  protected pools(d: Dev): Pool[] { return d.g.pools?.length ? d.g.pools : [{ name: 'LAN' }]; }
  protected clash(d: Dev, i: Iface) { return this.s().net.clash(d, i).map(o => o.g.name).join(', '); }
  protected host4(d: Dev, i: Iface, ip: string, mk: string, gw: string, dns: string) {
    const f = (x: string, n: string) => { if (x.trim() && !canon(x)) { this.done(`${n} no es una dirección válida.`, true); return false; } return true; };
    if (!i.dhcp) {
      const len = maskLen(this.mask(mk)); if (ip.trim() && !canon(ip)) return this.done('La dirección IP no es válida.', true);
      if (len < 0) return this.done('La máscara no es válida: los unos deben ir juntos, desde la izquierda.', true);
      const p = ip.trim() ? hostProblem(canon(ip)!, len) : null; if (p) return this.done(p, true); if (!f(gw, 'La puerta de enlace') || !f(dns, 'El DNS')) return;
      return this.set(d, `if ${i.n}\nip ${ip.trim() ? `${ip.trim()}/${len}` : 'none'}\ngw ${gw.trim() || 'none'}\ndns ${dns.trim() || 'none'}`);
    }
    if (f(dns, 'El DNS')) this.set(d, 'dns ' + (dns.trim() || 'none'));
  }
  protected host6(d: Dev, i: Iface, a: string, g: string) { if (!a.trim()) return this.clear6(d, i); const [x, l] = a.trim().split('/'); if (!x.includes(':') || !canon(x) || !(+l > 0 && +l <= 128)) return this.done('Escribe la dirección con su prefijo, por ejemplo 2001:db8:1::10/64.', true); if (g.trim() && !canon(g)) return this.done('La puerta de enlace no es válida.', true); d.g.gw6 = g.trim() ? canon(g)! : undefined; this.set(d, `if ${i.n}\nip6 ${a.trim()}`); }
  protected clear6(d: Dev, i: Iface) { i.auto6 = false; i.ip6 = undefined; i.v6 = false; d.g.gw6 = undefined; this.done(); }
  protected browse(d: Dev, u: string) { if (!u.trim()) return; const id = d.id, net = this.s().net; this.webOf.set({ id, r: 'wait' }); fetchUrl(net, d, u, r => { this.webOf.set({ id, r }); net.facts.push({ dev: d.g.name, cmd: 'curl ' + u.trim(), ok: r.ok }); }); }
  protected rec(d: Dev, n: string, t: string, v: string) { n = n.trim().toLowerCase(); v = v.trim(); if (!/^[\w.-]+$/.test(n)) return this.done('Escribe un nombre sin espacios.', true); if (t === 'CNAME' ? !/^[\w.-]+$/.test(v) : !canon(v) || (t === 'AAAA') !== v.includes(':')) return this.done(`Ese valor no sirve para un registro ${t}.`, true); this.set(d, `rec ${n} ${t} ${v}`); }
  protected wifi(d: Dev, ssid: string, p: string, c: string) { ssid = ssid.trim(); p = p.trim(); if (!ssid || /\s/.test(ssid + p)) return this.done('El nombre y la clave no pueden tener espacios.', true); if (p && p.length < 8) return this.done('La clave necesita al menos 8 caracteres.', true); const w = this.wlan(d)!; w.wifi = { ...w.wifi!, ssid, pass: p, ch: +c }; this.done(p ? undefined : 'Aplicado. Sin clave, cualquiera cerca puede entrar.', !p); }
  protected fwd(d: Dev, p: string, ip: string) { if (!(+p > 0 && +p < 65536) || !canon(ip)) return this.done('Escribe un puerto y la dirección del equipo interno.', true); this.set(d, `forward tcp ${p} ${ip.trim()}`); }
  protected pool(d: Dev, name: string, from: string, m: string, max: string, gw: string, dns: string) { const l = maskLen(this.mask(m)); if (!canon(from) || l < 0 || !(+max > 0) || [gw, dns].some(x => x.trim() && !canon(x))) return this.done('Revisa las direcciones del servicio DHCP.', true); this.set(d, `pool ${name} ${canon(from)}/${l} ${+max} ${gw.trim() || '-'} ${dns.trim() || '-'}`); }
}
