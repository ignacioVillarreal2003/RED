import { clamp, nf, viz } from './viz';

/** Rutas dentro de 10.50.0.0/16. `d`: bits después del /16; `i`: sus valores. */
export interface Pref { id: string; d: number; i: number; net: string; to: string }
export const PREFS: Pref[] = [
  { id: 'p16', d: 0, i: 0, net: '10.50.0.0/16', to: 'R2' }, { id: 'p17', d: 1, i: 1, net: '10.50.128.0/17', to: 'R3' }, { id: 'p18', d: 2, i: 3, net: '10.50.192.0/18', to: 'R4' },
  { id: 'p19', d: 3, i: 3, net: '10.50.96.0/19', to: 'R5' }, { id: 'p21', d: 5, i: 25, net: '10.50.200.0/21', to: 'R6' },
];
/** Baja por el árbol siguiendo los bits del tercer octeto hasta que no queda nada más específico. */
export function walk(x: number, on: (id: string) => boolean) {
  const r = PREFS.filter(p => on(p.id)), at = (d: number) => x >> (8 - d), hits: Pref[] = [];
  let d = 0;
  for (; ; d++) { const h = r.find(p => p.d === d && p.i === at(d)); if (h) hits.push(h); if (d === 5 || !r.some(p => p.d > d && p.i >> (p.d - d) === at(d))) break; }
  return { end: d, hits };
}
const isOn = (v: Record<string, unknown>) => (id: string) => id === 'p17' || id === 'p19' || !!v[id];
export const ARBOL = viz<{ t: number }>({
  alt: 'Un árbol que se divide en dos en cada nivel. Un punto baja según los bits del destino y recuerda la última ruta que encontró.', h: 500, hm: 470,
  ctl: [
    { k: 'range', id: 'x', label: 'Destino', min: 0, max: 255, v: 203, fmt: n => `10.50.${n}.1`, reset: true }, { k: 'flag', id: 'p16', label: 'Ruta 10.50.0.0/16', v: true, reset: true },
    { k: 'flag', id: 'p18', label: 'Ruta 10.50.192.0/18', v: true, reset: true }, { k: 'flag', id: 'p21', label: 'Ruta 10.50.200.0/21', v: true, reset: true }, { k: 'do', id: 'again', label: 'Bajar de nuevo', run: s => { s.t = 0; } },
  ],
  init: () => ({ t: 0 }),
  tick(s, dt, v) { s.t = Math.min(s.t + dt, (walk(v.x, isOn(v)).end + 1) * .9 + .1); },
  out(s, v) {
    const w = walk(v.x, isOn(v)), d = Math.min(w.end, Math.floor(s.t / .9)), h = w.hits.filter(p => p.d <= d).at(-1);
    return [['Tercer octeto', v.x.toString(2).padStart(8, '0')], ['Bits leídos', String(16 + d)], ['Mejor hasta ahora', h ? h.net : '0.0.0.0/0'], ['Se entrega a', h ? h.to : 'R1']];
  },
  say(s, v) {
    const w = walk(v.x, isOn(v)), d = Math.floor(s.t / .9), h = w.hits.filter(p => p.d <= d), l = h.at(-1);
    if (d > w.end) return `${w.end < 5 ? 'Debajo de este punto no queda ninguna ruta.' : 'Es el último nivel del dibujo.'} Gana ${l ? l.net + ', la última que encontró' : 'la predeterminada, porque no encontró ninguna otra'}.`;
    if (l?.d === d) return `Aquí hay una ruta: ${l.net}. La anota y sigue, por si más abajo hay una más específica.`;
    return `Bit ${16 + d}: vale ${(v.x >> (8 - d)) & 1}. Un 0 baja por la izquierda y un 1, por la derecha.`;
  },
  draw(g, s, v) {
    const on = isOn(v), w = walk(v.x, on), small = g.w < 560, X = (d: number, i: number) => 5 + (90 * (i + .5)) / 2 ** d, Y = (d: number) => 20 + d * 14, d = Math.min(w.end, Math.floor(s.t / .9)), k = clamp((s.t / .9 - d) * 1.4);
    g.text(50, 5, '0.0.0.0/0 → R1', { size: 13, b: !w.hits.some(p => p.d <= d), c: w.hits.some(p => p.d <= d) ? 'ink-2' : 'ok' }); g.line(50, 8, 50, Y(0), 'line', 2);
    for (let q = 1; q <= 5; q++) for (let i = 0; i < 2 ** q; i++) g.line(X(q - 1, i >> 1), Y(q - 1), X(q, i), Y(q), 'line', 1.5);
    for (let q = 1; q <= d; q++) { const i = v.x >> (8 - q), a = X(q - 1, i >> 1), b = X(q, i); g.line(a, Y(q - 1), b, Y(q), 'acc', 4); g.text((a + b) / 2 + (i & 1 ? 1.8 : -1.8), (Y(q - 1) + Y(q)) / 2 - 1, String(i & 1), { mono: true, b: true, c: 'acc', size: 14 }); }
    for (let q = 0; q <= 5; q++) for (let i = 0; i < 2 ** q; i++) if (!PREFS.some(p => p.d === q && p.i === i && on(p.id))) g.dot(X(q, i), Y(q), small ? 2 : 3, { c: 'ink-2' });
    const win = w.hits.filter(p => p.d <= d).at(-1);
    for (const p of PREFS) if (on(p.id)) { const me = p === win; g.dot(X(p.d, p.i), Y(p.d), me ? 9 : 6, { c: me ? 'ok' : 'p1' }); g.tag(X(p.d, p.i) + (p.id === 'p19' ? -(small ? 9 : 5) : small ? 8 : 5), Y(p.d) + (p.d === 5 ? 6 : -4.5), `/${16 + p.d} → ${p.to}`, me ? 'ok' : 'p1', 12); }
    if (d < w.end) { const i = v.x >> (7 - d); const a = X(d, v.x >> (8 - d)), b = X(d + 1, i); g.dot(a + (b - a) * k, Y(d) + 14 * k, 6, { c: 'acc' }); } else g.dot(X(d, v.x >> (8 - d)), Y(d), 5, { c: 'acc' });
  },
});

type P3 = [number, number, number];
/** Segundos de red por cada segundo de pantalla. Sale un paquete por segundo de red. */
const FAST = 4;
interface Pk { from: number; to: number; u: number; dead: boolean }
export interface Corte { t: number; next: number; cut: boolean; at: number; alt: boolean; p: Pk[]; ok: number; lost: number; gap: number; last: number }
export const corteInit = (): Corte => ({ t: 0, next: 0, cut: false, at: -99, alt: false, p: [], ok: 0, lost: 0, gap: 0, last: 0 });
/** Cuánto tarda la red en usar el otro camino. */
export const delay = (mode: string, fault: string) => (mode === 'est' ? Infinity : fault === 'cable' || mode === 'bfd' ? 1 : 40);
/** Siguiente salto hacia E. 0 a 4 son A, B, C, D y E. */
const hop = (at: number, alt: boolean) => (at === 0 ? (alt ? 2 : 1) : at === 1 ? (alt ? 0 : 4) : at === 2 ? 3 : 4);
export function corteStep(s: Corte, dt: number, mode: string, fault: string) {
  s.t += dt * FAST; const since = s.t - s.at;
  if (mode === 'est') s.alt = false; else if (s.cut && since >= delay(mode, fault)) s.alt = true; else if (!s.cut && s.alt && since >= 10) s.alt = false;
  while (s.t >= s.next) { s.next++; s.p.push({ from: 0, to: hop(0, s.alt), u: 0, dead: false }); }
  for (const p of s.p) {
    if (s.cut && !p.dead && ((p.from === 1 && p.to === 4) || (p.from === 4 && p.to === 1))) p.dead = true;
    p.u += dt * 1.5;
    if (p.dead ? p.u >= .6 : p.u >= 1) { if (p.dead) { s.lost++; s.gap++; p.to = -1; } else if (p.to === 4) { s.ok++; s.last = s.gap; if (!s.cut || s.alt) s.gap = 0; p.to = -1; } else { p.from = p.to; p.to = hop(p.to, s.alt); p.u = 0; } }
  }
  s.p = s.p.filter(p => p.to >= 0);
}
const POS: P3[] = [[-6, 0, 0], [0, 0, -2.6], [-3, 0, 2.8], [3, 0, 2.8], [6, 0, 0]], WIRE: [number, number][] = [[0, 1], [1, 4], [0, 2], [2, 3], [3, 4]];
export const DESVIO = viz<Corte>({
  alt: 'Cinco routers con dos caminos entre A y E. Al cortar el enlace del camino corto, los paquetes se pierden hasta que la red usa el otro.', h: 470, hm: 380, cam: [8, 42, 17], look: [0, 0, .3],
  ctl: [
    { k: 'pick', id: 'mode', label: 'Rutas', opts: [['est', 'Estáticas'], ['ospf', 'OSPF'], ['bfd', 'OSPF con BFD']], v: 'est', reset: true }, { k: 'pick', id: 'fault', label: 'Tipo de falla', opts: [['cable', 'La interfaz de B se apaga'], ['muda', 'Ninguna interfaz se apaga']], v: 'cable', reset: true },
    { k: 'do', id: 'cut', label: 'Cortar o reparar B–E', run: s => { s.cut = !s.cut; s.at = s.t; if (s.cut) s.gap = 0; } },
  ],
  init: corteInit,
  tick(s, dt, v) { corteStep(s, dt, v.mode, v.fault); },
  out: s => [['Entregados', nf(s.ok)], ['Perdidos', nf(s.lost)], ['Camino en uso', s.alt ? 'A → C → D → E' : s.cut ? 'A → B, cortado' : 'A → B → E'], [s.cut ? 'Desde el corte' : 'Reloj', `${nf(s.cut ? s.t - s.at : s.t)} s`]],
  say(s, v) {
    if (!s.cut) return s.alt ? 'El enlace volvió. Los routers esperan a ser vecinos otra vez antes de regresar al camino corto, y mientras tanto no se pierde nada.' : 'Sale un paquete por segundo y todos toman el camino corto. Corta el enlace entre B y E.';
    if (s.alt) return 'La red ya usa el camino largo. Nadie intervino. Los paquetes perdidos no vuelven: si hacían falta, TCP los pide de nuevo.';
    if (v.mode === 'est') return 'A sigue enviando a B, porque es lo que dice su ruta. El otro camino está libre y nadie lo usa. Así quedará hasta que alguien la cambie.';
    return v.fault === 'muda' && v.mode === 'ospf' ? 'B y E dejaron de oírse, y sus puertos siguen encendidos. B espera a que se cumplan 40 segundos sin saludos para dar a E por perdido.' : 'B notó la falla y avisa a los demás. En un instante todos recalculan.';
  },
  scene(k, s0) {
    void s0;
    k.box([15, .05, 9], 'soft', [0, -.04, 0], { r: .01 });
    const D = POS.map((p, i) => k.dev('router', p, 'ABCDE'[i])), up = (p: P3): P3 => [p[0], .2, p[2]], W = WIRE.map(([a, b]) => ({ a, b, l: k.path([up(POS[a]), up(POS[b])], 'line', { r: .06 }) })), tag = k.tag('', [3, .3, -1.3], .5), pool = Array.from({ length: 24 }, () => ({ g: k.pkt('p1', .42), r: k.pkt('bad', .42) }));
    return s => {
      for (const { a, b, l } of W) { const main = a === 1 || (a === 0 && b === 1), hot = s.alt ? !main : main; l.tint(a === 1 && s.cut ? 'bad' : hot ? 'acc' : 'line', a === 1 && s.cut ? .35 : 1); }
      tag.set(s.cut ? 'cortado' : '', 'bad'); tag.show(s.cut); D[1].tint(s.cut && s.alt ? 'bad' : undefined);
      pool.forEach((m, i) => { const p = s.p[i]; m.g.visible = !!p && !p.dead; m.r.visible = !!p && p.dead; if (p) { const a = POS[p.from], b = POS[p.to], o = p.dead ? m.r : m.g; o.position.set(a[0] + (b[0] - a[0]) * p.u, .45 - (p.dead ? p.u * .5 : 0), a[2] + (b[2] - a[2]) * p.u); } });
    };
  },
});
