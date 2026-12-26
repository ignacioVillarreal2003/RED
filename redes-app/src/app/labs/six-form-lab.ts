import { Component, computed, signal } from '@angular/core';
import { parse6 } from '../core/ipv6';

type S = 'ok' | 'bad' | '';
export interface Form { near: S; far: S; x: string }
const same = (a: string[], b: string[], len: number) => { const f = (h: string[]) => h.map(q => parseInt(q, 16).toString(2).padStart(16, '0')).join('').slice(0, len); return f(a) === f(b); };
const RG = '2001:0db8:0050:0011:0000:0000:0000:0001'.split(':'), RL = 'fe80:0000:0000:0000:0000:0000:0000:0001'.split(':');
/** Qué puede hacer un equipo con la configuración escrita a mano. R1 es 2001:db8:50:11::1 y fe80::1. */
export function check6(ip: string, len: number, gw: string): Form {
  const a = parse6(ip), g = gw.trim() ? parse6(gw) : null, no = (x: string): Form => ({ near: 'bad', far: 'bad', x });
  if ('e' in a) return no('Dirección: ' + a.e);
  if (g && 'e' in g) return no('Puerta de enlace: ' + g.e);
  const v = parseInt(a.h[0], 16);
  if (v >> 8 === 0xff) return no('Una dirección que empieza con ff es un grupo. Ningún equipo puede tenerla como propia.');
  if (same(a.h, RG, 128)) return no('Esa es la dirección de R1. El equipo comprueba antes de usarla, descubre que está ocupada y no la activa.');
  if (v >> 6 === 0x3fa) return { near: 'ok', far: 'bad', x: 'Es de enlace local, y el equipo ya tenía una. Sirve para los vecinos. Para salir hace falta una global.' };
  const home = same(a.h, RG, 64);
  if (!home) return { near: 'bad', far: 'bad', x: 'La red no coincide con la de R1, 2001:db8:50:11. Los vecinos globales le parecen lejanos y, aunque un paquete salga, la respuesta va a buscarlo a otra red.' };
  const gl = g && 'h' in g ? g.h : null, isLL = gl && parseInt(gl[0], 16) >> 6 === 0x3fa;
  if (len > 64) return { near: '', far: gl && (same(gl, RL, 128) || same(gl, RG, 128)) ? 'ok' : 'bad', x: `Con /${len}, parte de los vecinos le parece lejana y les habla a través de R1. Funciona con rodeos, y no con todos. En una LAN el prefijo es /64.` };
  if (len < 64) return { near: 'ok', far: gl ? '' : 'bad', x: `Con /${len}, otras redes de la empresa le parecen locales. Las busca en su propio cable y no las encuentra. Internet puede funcionar, y eso despista.` };
  if (!gl) return { near: 'ok', far: 'bad', x: 'Sin puerta de enlace habla solo con su red. Si R1 envía anuncios, el equipo igual puede aprenderla de ahí.' };
  if (same(gl, a.h, 128)) return { near: 'ok', far: 'bad', x: 'La puerta de enlace es el propio equipo. Tiene que ser la dirección de R1.' };
  if (same(gl, RL, 128)) return { near: 'ok', far: 'ok', x: 'Es lo recomendado. Si mañana cambia el prefijo de la empresa, fe80::1 sigue siendo la misma.' };
  if (same(gl, RG, 128)) return { near: 'ok', far: 'ok', x: 'Funciona. Usa la dirección global de R1, que habría que corregir en cada equipo si cambia el prefijo.' };
  return { near: 'ok', far: 'bad', x: isLL ? 'Es una dirección fe80, y no es la de R1. Nadie contesta a la pregunta por su MAC.' : same(gl, RG, 64) ? 'Está en la red correcta, pero no es la de R1.' : 'Esa dirección está en otra red. La puerta de enlace tiene que ser un vecino.' };
}
const E: [string, string, number, string][] = [['Como en el ejemplo', '2001:db8:50:11::10', 64, '2001:db8:50:11::1'], ['Recomendada', '2001:db8:50:11::10', 64, 'fe80::1'], ['Dirección repetida', '2001:db8:50:11::1', 64, 'fe80::1'], ['Subred equivocada', '2001:db8:50:1::10', 64, 'fe80::1'], ['Prefijo corto', '2001:db8:50:11::10', 48, 'fe80::1']];
/** Formulario de IPv6 manual, con diagnóstico. */
@Component({
  selector: 'lab-six-form',
  template: `<div class="lab"><div class="row" role="group" aria-label="Ejemplos">@for (e of E; track e[0]) { <button class="btn" type="button" [attr.aria-pressed]="ip() === e[1] && len() === e[2] && gw() === e[3]" (click)="ip.set(e[1]); len.set(e[2]); gw.set(e[3])">{{ e[0] }}</button> }</div>
    <div class="f"><label class="field"><span>Dirección IPv6</span><input class="num" type="text" autocomplete="off" spellcheck="false" maxlength="42" [value]="ip()" (input)="ip.set($any($event.target).value)"></label><label class="field"><span>Longitud del prefijo de subred</span><input class="num" type="number" min="1" max="128" [value]="len()" (input)="len.set(+$any($event.target).value || 0)"></label><label class="field"><span>Puerta de enlace predeterminada</span><input class="num" type="text" autocomplete="off" spellcheck="false" maxlength="42" placeholder="vacía" [value]="gw()" (input)="gw.set($any($event.target).value)"></label></div>
    <ul><li><span>Habla con sus vecinos</span><b [class]="r().near">{{ T[r().near] }}</b></li><li><span>Llega a otras redes</span><b [class]="r().far">{{ T[r().far] }}</b></li></ul>
    <p class="say" aria-live="polite">{{ r().x }}</p></div>`,
  styles: `.f{display:grid;gap:.9rem;margin:1.2rem 0;max-width:30rem}input{width:100%;min-width:0}input[type=number]{max-width:7rem;border:1px solid var(--line);background:var(--bg);color:inherit;border-radius:8px;padding:.5rem .7rem;min-height:42px}ul{list-style:none;padding:0!important;margin:0!important;display:grid;gap:.4rem}li{margin:0!important;padding:.6rem .85rem!important;display:flex;justify-content:space-between;gap:1rem;border:1px solid var(--line);border-radius:10px;background:var(--bg)}.ok{color:var(--ok)}.bad{color:var(--bad)}.say{min-height:6rem}`,
})
export class SixFormLab {
  protected readonly E = E; protected readonly T: Record<S, string> = { ok: 'Sí', bad: 'No', '': 'A medias' };
  protected readonly ip = signal(E[0][1]); protected readonly len = signal(64); protected readonly gw = signal(E[0][3]);
  protected readonly r = computed(() => this.len() < 1 || this.len() > 128 ? { near: 'bad', far: 'bad', x: 'El prefijo va de 1 a 128.' } as Form : check6(this.ip(), this.len(), this.gw()));
}
