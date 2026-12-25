import { Component, computed, signal } from '@angular/core';

const M: [string, number][] = [['255.255.255.0', 24], ['255.255.0.0', 16], ['255.255.255.240', 28]];
const num = (s: string): number | null => { const p = s.trim().split('.'); return p.length === 4 && p.every(q => /^\d{1,3}$/.test(q) && +q < 256) ? p.reduce((a, q) => a * 256 + +q, 0) : null; };
const net = (n: number, b: number) => Math.floor(n / 2 ** (32 - b));
const USED: Record<string, string> = { '10.1.4.1': 'el router', '10.1.4.10': 'la impresora', '10.1.4.21': 'la PC de recepción', '10.1.4.22': 'la PC del consultorio' };
const PRE = [{ n: 'Como la dejaron', v: ['10.1.40.23', '255.255.255.0', '10.1.4.1'] }, { n: 'Dirección repetida', v: ['10.1.4.22', '255.255.255.0', '10.1.4.1'] }, { n: 'Máscara equivocada', v: ['10.1.4.23', '255.255.0.0', '10.1.4.1'] }, { n: 'Puerta de enlace equivocada', v: ['10.1.4.23', '255.255.255.0', '10.1.4.11'] }, { n: 'Usar DHCP', v: ['10.1.4.23', '255.255.255.0', '10.1.4.1'] }];
/** Configurar a mano la portátil de enfermería y ver qué alcanza. */
@Component({
  selector: 'lab-static',
  template: `<div class="lab"><div class="row" role="group" aria-label="Ejemplos">@for (p of PRE; track p.n) { <button class="btn" type="button" [attr.aria-pressed]="same(p.v)" (click)="set(p.v)">{{ p.n }}</button> }</div>
    <div class="f"><label class="field"><span>Dirección IP</span><input class="num" type="text" autocomplete="off" maxlength="15" [value]="ip()" (input)="ip.set($any($event.target).value)"></label>
      <label class="field"><span>Máscara de subred</span><select class="num" [value]="mask()" (change)="mask.set($any($event.target).value)">@for (m of M; track m[0]) { <option [value]="m[0]" [selected]="m[0] === mask()">{{ m[0] }}</option> }</select></label>
      <label class="field"><span>Puerta de enlace</span><input class="num" type="text" autocomplete="off" maxlength="15" [value]="gw()" (input)="gw.set($any($event.target).value)"></label></div>
    <ul>@for (r of r().rows; track r.n) { <li><b [class]="r.ok ? 'ok' : 'bad'">{{ r.ok ? 'Llega' : 'No llega' }}</b><span>{{ r.n }}<small class="num">{{ r.ip }}</small></span></li> }</ul>
    <p class="say" aria-live="polite"><strong [class]="r().good ? 'ok' : 'bad'">{{ r().t }}</strong> {{ r().d }}</p></div>`,
  styles: `.f{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.8rem;margin:1.1rem 0}ul{list-style:none;padding:0!important;margin:0!important;display:grid;gap:.5rem}li{margin:0!important;padding:.6rem .8rem!important;background:var(--bg);border-radius:8px;display:grid;grid-template-columns:5.5rem 1fr;align-items:baseline}li::before{content:none!important}li span{display:flex;flex-wrap:wrap;gap:.1rem .8rem;justify-content:space-between}.say .ok,li .ok{color:var(--ok)}.say .bad,li .bad{color:var(--bad)}@media(max-width:680px){.f{grid-template-columns:minmax(0,1fr)}}`,
})
export class StaticLab {
  protected readonly PRE = PRE;
  protected readonly M = M;
  protected readonly ip = signal(PRE[0].v[0]);
  protected readonly mask = signal(PRE[0].v[1]);
  protected readonly gw = signal(PRE[0].v[2]);
  protected set(v: string[]) { this.ip.set(v[0]); this.mask.set(v[1]); this.gw.set(v[2]); }
  protected same(v: string[]) { return v[0] === this.ip() && v[1] === this.mask() && v[2] === this.gw(); }
  protected readonly r = computed(() => {
    const L = [{ n: 'Impresora de la planta', ip: '10.1.4.10' }, { n: 'Servidor de historias clínicas, en otra red', ip: '10.1.9.20' }];
    const out = (a: boolean, b: boolean, t: string, d: string) => ({ rows: [{ ...L[0], ok: a }, { ...L[1], ok: b }], good: a && b, t, d });
    const me = num(this.ip()), g = num(this.gw()), b = M.find(m => m[0] === this.mask())![1], s = this.ip().trim();
    if (me === null) return out(false, false, 'Esa dirección no es válida.', 'Son cuatro números del 0 al 255. Este error sí lo detecta el equipo.');
    if (USED[s]) return out(false, false, 'Hay un conflicto.', `Esa dirección ya la usa ${USED[s]}. Uno de los dos equipos, o ambos, perderá la conexión.`);
    const host = me % 2 ** (32 - b);
    if (host === 0 || host === 2 ** (32 - b) - 1) return out(false, false, 'Esa dirección no es para un equipo.', 'Con esta máscara, nombra a la red o es la de difusión.');
    if (net(me, 24) !== net(num('10.1.4.0')!, 24)) return out(false, false, 'Es de otra red.', 'La planta usa direcciones que empiezan con 10.1.4. El equipo la acepta sin quejarse, pero desde aquí nadie puede contestarle.');
    const near = net(me, b) === net(num(L[0].ip)!, b), gok = this.gw().trim() === '10.1.4.1' && g !== null && net(g, b) === net(me, b);
    const far = net(me, b) === net(num(L[1].ip)!, b);
    if (far) return out(true, false, 'La máscara es demasiado amplia.', 'El equipo cree que el servidor está en su misma red. Lo busca en la planta en lugar de enviarle el mensaje al router.');
    if (!gok) return out(near, false, near ? 'No tiene salida.' : 'Queda aislado.', this.gw().trim() !== '10.1.4.1' ? 'En la dirección de la puerta de enlace no hay ningún router. Dentro de la planta funciona, y por eso confunde.' : 'Con esta máscara, el router queda fuera de su red.');
    return out(true, true, b === 24 ? 'Todo en orden.' : 'Funciona de casualidad.', b === 24 ? 'Los tres datos coinciden con la red de la planta. DHCP los habría entregado así, sin escribir nada.' : 'Llega a estos dos destinos, pero la máscara no es la de la planta: con el resto de los equipos puede fallar.');
  });
}
