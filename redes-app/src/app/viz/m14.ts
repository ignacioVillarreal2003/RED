import { clamp, nf, viz } from './viz';

type P3 = [number, number, number];
export type Edge = [a: number, b: number, cost: number];
/** Costo mínimo de cada router hasta `to`, y a quién le entrega. */
export function dijkstra(n: number, e: Edge[], to: number) {
  const d = Array<number>(n).fill(Infinity), via = Array<number>(n).fill(-1), left = new Set(d.keys()); d[to] = 0;
  while (left.size) { let u = -1; for (const x of left) if (u < 0 || d[x] < d[u]) u = x; left.delete(u); if (d[u] === Infinity) break; for (const [a, b, c] of e) { const w = a === u ? b : b === u ? a : -1; if (w >= 0 && d[u] + c < d[w]) { d[w] = d[u] + c; via[w] = u; } } } return { d, via };
}
const N: [string, number, number][] = [['A', -6, 0], ['B', -3, -3], ['C', -3, 3], ['D', 0, 0], ['E', 3, -3], ['F', 3, 3], ['G', 6, 0]];
const edges = (v: Record<string, unknown>): Edge[] => { const n = (k: string) => v[k] as number; return ([[0, 1, n('ab')], [0, 2, 4], [1, 3, 3], [2, 3, 2], [1, 4, 6], [3, 4, n('de')], [3, 5, 5], [2, 5, 7], [4, 6, 2], [5, 6, 3]] as Edge[]).filter(([a, b]) => !(v['cut'] && a === 4 && b === 6)); };
interface Mapa { h: number[]; p: { from: number; to: number; u: number }[]; t: number }
export const RELIEVE = viz<Mapa>({
  alt: 'Siete routers puestos a la altura de lo que cuesta llegar al destino. Los paquetes bajan hasta él.', h: 540, hm: 440, cam: [22, 30, 21], look: [0, 1.4, 0],
  ctl: [{ k: 'pick', id: 'to', label: 'Destino', opts: N.map(([n], i) => [String(i), `Router ${n}`]), v: '6' }, { k: 'range', id: 'ab', label: 'Costo del enlace A–B', min: 1, max: 12, v: 2 }, { k: 'range', id: 'de', label: 'Costo del enlace D–E', min: 1, max: 12, v: 2 }, { k: 'flag', id: 'cut', label: 'Cortar el enlace E–G', v: false }],
  init: () => ({ h: N.map(() => 0), p: [], t: 0 }),
  tick(s, dt, v) {
    const { d, via } = dijkstra(7, edges(v), +v.to); s.h = s.h.map((h, i) => h + ((d[i] === Infinity ? 8 : d[i] * .42) - h) * Math.min(1, dt * 4)); s.t += dt; if (s.t > .8) { s.t = 0; const o = +v.to === 0 ? 6 : 0; s.p.push({ from: o, to: via[o], u: 0 }); const r = [1, 2, 3, 4, 5].filter(x => x !== +v.to); const x = r[Math.floor(Math.random() * r.length)]; if (Math.random() < .35) s.p.push({ from: x, to: via[x], u: 0 }); }
    for (const p of s.p) { p.u += dt * .9; if (p.u >= 1) { p.from = p.to; p.to = via[p.to]; p.u -= 1; } } s.p = s.p.filter(p => p.to >= 0 && p.from !== +v.to);
  },
  out(_s, v) { const o = +v.to === 0 ? 6 : 0, { d, via } = dijkstra(7, edges(v), +v.to), r = [o]; while (via[r.at(-1)!] >= 0) r.push(via[r.at(-1)!]); return [['Camino elegido', r.map(i => N[i][0]).join(' → ')], ['Costo total', nf(d[o])], ['Saltos', String(r.length - 1)]]; },
  say: (_s, v) => v.cut ? 'Sin el enlace E–G, E ya no está cerca del destino y sube. El tráfico encuentra solo la nueva bajada, por F. Ningún router necesitó un mapa del camino completo para reenviar.' : 'La altura de cada router es lo que cuesta llegar desde ahí hasta el destino. Cada uno entrega el paquete al vecino que lo acerca más, y por eso siempre baja. Nunca puede dar vueltas en círculo.',
  scene(k, s, v) {
    void v; const D = N.map(([n, x, z]) => k.dev('router', [x, 0, z], n)), col = N.map(([, x, z]) => k.cyl(.12, 1, 'body-2', [x, .5, z])), base = N.map(([, x, z]) => k.cyl(.7, .05, 'line', [x, .02, z])); void base;
    const all = edges({ ab: 1, de: 1 }), rods = all.map(() => ({ m: k.cyl(.05, 1, 'body-2'), t: k.tag('', [0, 0, 0], .28) })), pool = Array.from({ length: 24 }, () => k.pkt('p1', .4)); k.box([15, .05, 9], 'soft', [0, -.04, 0], { r: .01 });
    const P = (i: number): P3 => [N[i][1], s.h[i] + .2, N[i][2]];
    return (st, vv) => {
      const e = edges(vv), { via } = dijkstra(7, e, +vv.to); D.forEach((d, i) => { d.g.position.y = st.h[i]; col[i].scale.y = Math.max(.01, st.h[i]); col[i].position.y = st.h[i] / 2; d.tint(i === +vv.to ? 'ok' : undefined); });
      all.forEach(([a, b], i) => { const x = e.find(q => q[0] === a && q[1] === b), p = P(a), q = P(b), { m, t } = rods[i], dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], len = Math.hypot(dx, dy, dz); m.position.set((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2); m.scale.set(1, len, 1); m.quaternion.setFromUnitVectors(m.up.clone().set(0, 1, 0), m.up.clone().set(dx / len, dy / len, dz / len)); const used = via[a] === b || via[b] === a; k.tint(m, !x ? 'bad' : used ? 'acc' : 'body-2', x ? 1 : .25); t.at.position.copy(m.position); t.set(x ? String(x[2]) : 'cortado', !x ? 'bad' : used ? 'acc' : undefined); });
      pool.forEach((m, i) => { const p = st.p[i]; m.visible = !!p; if (p) { const a = P(p.from), b = P(p.to), u = clamp(p.u); m.position.set(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + .3, a[2] + (b[2] - a[2]) * u); } });
    };
  },
});

export interface Rumor { d: number[]; hist: number[][]; acc: number; round: number; cut: boolean; at: number }
export const INF = 16;
export const rumorInit = (): Rumor => ({ d: [3, 2, 1], hist: [[3, 2, 1]], acc: 0, round: 0, cut: false, at: 0 });
/** Una ronda de vector distancia en la cadena A — B — C — red. Cada uno solo sabe lo que le cuentan sus vecinos. */
export function rumorStep(s: Rumor, split: boolean) {
  const [a, b, c] = s.d;
  // B aprende de A y de C. Con horizonte dividido, A no le devuelve a B lo que aprendió de B.
  const toB = Math.min(c, split ? INF : a), nb = Math.min(INF, toB + 1), nc = s.cut ? Math.min(INF, (split ? INF : b) + 1) : 1, na = Math.min(INF, b + 1);
  if (na !== a || nb !== b || nc !== c) s.round++; s.d = [na, nb, nc]; s.hist.push([...s.d]); if (s.hist.length > 24) s.hist.shift();
}
export const RUMOR = viz<Rumor>({
  alt: 'Tres routers en fila que se cuentan a qué distancia está una red. Al caerse, la cuenta sube hasta 16.', h: 460, hm: 440,
  ctl: [{ k: 'do', id: 'cut', label: 'Cortar o reparar la red', run: s => { s.cut = !s.cut; s.at = s.round; if (s.cut) s.d[2] = INF; } }, { k: 'flag', id: 'split', label: 'Horizonte dividido', v: false }, { k: 'range', id: 'v', label: 'Rapidez', min: 1, max: 4, v: 2, fmt: n => `${n} por segundo` }],
  init: rumorInit, tick(s, dt, v) { s.acc += dt * v.v; if (s.acc >= 1) { s.acc = 0; rumorStep(s, v.split); } },
  out: s => [['Rondas hasta enterarse', String(s.round - s.at)], ['En un equipo real', `unos ${nf(((s.round - s.at) * 30) / 60, 1)} min`], ['Estado', s.cut ? (s.d.every(x => x >= INF) ? 'Todos saben que cayó' : 'Creen que hay un camino') : s.d.join() === '3,2,1' ? 'Tablas correctas' : 'Actualizando']],
  say: (s, v) => !s.cut ? 'Cada router repite lo que sabe a sus vecinos. Nadie ve el mapa completo: solo oye "yo llego en 2". Corta la red de la derecha.' : v.split ? 'B ya no le cuenta a C algo que aprendió de C. Sin ese eco, la mala noticia avanza un router por ronda y termina enseguida.' : s.d.every(x => x >= INF) ? 'Llegaron a 16, que en RIP significa "inalcanzable". Recién ahora todos lo saben. Activa el horizonte dividido, repara y vuelve a cortar.' : 'C perdió la red, pero B todavía dice que llega. C le cree, sin saber que ese camino pasaba por él mismo. El error va y viene, y crece un poco en cada ronda. Mientras tanto, los paquetes giran en círculo.',
  draw(g, s) {
    const X = [14, 38, 62, 88], y = 18, m = g.w < 560; g.line(X[0], y, X[1], y, 'ink-2', 3); g.line(X[1], y, X[2], y, 'ink-2', 3); g.line(X[2], y, X[3], y, s.cut ? 'bad' : 'ink-2', 3, s.cut ? [5, 7] : []); if (s.cut) g.text((X[2] + X[3]) / 2, y, '✕', { c: 'bad', size: 22, b: true });
    const u = clamp(s.acc * 1.4); if (u < 1) for (const [a, b, t] of [[0, 1, s.d[0]], [1, 0, s.d[1]], [1, 2, s.d[1]], [2, 1, s.d[2]]] as const) { const x = X[a] + (X[b] - X[a]) * (.2 + u * .6); g.dot(x, y + (b > a ? -3 : 3), 9, { c: b > a ? 'p1' : 'p3' }); g.text(x, y + (b > a ? -3 : 3) + .2, t >= INF ? '∞' : String(t), { c: 'bg', b: true, size: 11 }); }
    ['A', 'B', 'C'].forEach((n, i) => { g.dev('router', X[i], y, n, { on: true, c: s.d[i] >= INF ? 'bad' : undefined }); g.text(X[i], y + 19, s.d[i] >= INF ? '16' : String(s.d[i]), { mono: true, b: true, size: 26, c: s.d[i] >= INF ? 'bad' : 'ink' }); }); g.dev('server', X[3], y, 'Red', { c: s.cut ? 'bad' : 'ok', on: true }); g.text(X[3], y + 19, m ? 'distancia' : 'distancia que cree tener', { size: 12, c: 'ink-2' });
    const x0 = 7, W = 89, Y = (q: number) => 95 - (q / 16) * 41; for (const q of [0, 4, 8, 12, 16]) { g.line(x0, Y(q), x0 + W, Y(q), 'line', 1); g.text(x0 - 1.5, Y(q), String(q), { al: 'right', size: 12, c: 'ink-2', mono: true }); } (['p1', 'p2', 'p3'] as const).forEach((c, i) => { g.poly(s.hist.map((h, j) => [x0 + (W * j) / 24, Y(h[i])]), c, 2.5); const h = s.hist.at(-1)![i]; g.dot(x0 + (W * (s.hist.length - 1)) / 24, Y(h), 5, { c }); g.tag(x0 + 4 + i * 7 * (m ? 1.5 : 1), 50, 'ABC'[i], c); });
  },
});
