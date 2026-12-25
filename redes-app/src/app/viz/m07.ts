import { clamp, lerp, nf, viz } from './viz';

const TONES = ['p1', 'p2', 'p3', 'p4'] as const, OUT = .5;
interface Trama { i: number; o: number; f: number; u: number; z: number }
export interface Matriz { in: (Trama | null)[]; q: Trama[][]; go: Trama[]; drop: Trama[]; ok: number; lost: number; t: number; free: number[] }
export const matrizInit = (): Matriz => ({ in: [null, null, null, null], q: [[], [], [], []], go: [], drop: [], ok: 0, lost: 0, t: 0, free: [0, 0, 0, 0] });
/** Un switch de cuatro puertos: recibe, consulta, cruza la matriz y espera en la cola de salida. */
export function matrizStep(s: Matriz, dt: number, o: { load: number; all: boolean; buf: number }) {
  s.t += dt;
  s.in.forEach((f, i) => {
    if (!f) { if (Math.random() < (dt / OUT) * (o.load / (1 - Math.min(.95, o.load)))) { let to = o.all && i ? 0 : Math.floor(Math.random() * 3); if (!(o.all && i) && to >= i) to++; s.in[i] = { i, o: to, f: 0, u: 0, z: 0 }; } return; }
    f.u += dt / OUT; if (f.u < 1) return;
    s.in[i] = null; f.f = 1; f.u = 0; if (s.q[f.o].length >= o.buf) { s.lost++; s.drop.push(f); } else s.q[f.o].push(f);
  });
  s.q.forEach((q, i) => { q.forEach(f => { f.u = Math.min(1, f.u + dt / .4); }); s.free[i] -= dt; if (s.free[i] <= 0 && q.length && q[0].u >= 1) { const f = q.shift()!; f.u = 0; s.go.push(f); s.free[i] = OUT; s.ok++; } });
  for (const l of [s.go, s.drop]) l.forEach(f => { f.u += dt / .8; }); s.go = s.go.filter(f => f.u < 1); s.drop = s.drop.filter(f => f.u < 1);
}
export const MATRIZ = viz<Matriz>({
  alt: 'Interior de un switch de cuatro puertos: entradas a la izquierda, matriz en el centro y colas de salida adelante.', h: 520, hm: 430, cam: [28, 48, 21], look: [-.6, 0, 1.9],
  ctl: [
    { k: 'range', id: 'load', label: 'Tráfico en cada entrada', min: 10, max: 95, step: 5, v: 45, fmt: n => `${n} %` },
    { k: 'pick', id: 'all', label: 'Hacia dónde va', opts: [['no', 'Repartido entre todos'], ['si', 'Casi todo al puerto 1']], v: 'no' }, { k: 'range', id: 'buf', label: 'Lugares en cada cola', min: 1, max: 8, v: 5 },
  ],
  init: matrizInit, tick: (s, dt, v) => matrizStep(s, dt, { load: v.load / 100, all: v.all === 'si', buf: v.buf }),
  out: s => [['Entregadas', nf(s.ok)], ['Descartadas', `${nf(s.lost)} (${nf((100 * s.lost) / Math.max(1, s.ok + s.lost))} %)`], ['En cola, puerto 1', String(s.q[0].length)]],
  say: (s, v) => v.all === 'si' ? (3 * v.load > 105 ? 'Tres entradas empujan hacia una sola salida. La matriz puede con todas; el cable del puerto 1, no. La cola se llena y lo que no entra se descarta.' : 'Todo va al puerto 1, pero la suma todavía cabe por ese cable. La cola absorbe los momentos en que dos tramas llegan juntas.') : v.load > 80 ? 'Con mucho tráfico repartido, a veces dos tramas eligen la misma salida. Las colas están para esos choques breves.' : 'Varias tramas cruzan a la vez sin molestarse, porque cada una usa su propia fila y su propia columna. Un hub no puede hacer esto.',
  scene(k) {
    const X = (o: number) => -2.1 + o * 1.4, Z = (i: number) => -2.1 + i * 1.1;
    k.box([7.4, .12, 5.4], 'soft', [.3, -.1, -.3]); const rows = [0, 1, 2, 3].map(i => { k.box([.9, .5, .7], 'body', [-3.7, .2, Z(i)]); k.tag(`Entra ${i + 1}`, [-5, .7, Z(i)], 0, TONES[i]); k.path([[-6.4, .12, Z(i)], [-4.1, .12, Z(i)]], 'body-2', { r: .06 }); return k.path([[-3.2, .1, Z(i)], [2.6, .1, Z(i)]], 'line', { r: .03 }); });
    const cols = [0, 1, 2, 3].map(o => k.path([[X(o), .03, -2.5], [X(o), .03, 2]], 'line', { r: .03 })), slots = [0, 1, 2, 3].map(o => Array.from({ length: 8 }, (_, j) => k.box([.62, .06, .3], 'body-2', [X(o), 0, 5.2 - j * .4], { r: .02 })));
    [0, 1, 2, 3].forEach(o => { k.tag(`Sale ${o + 1}`, [X(o), .4, 6.9], 0); k.path([[X(o), .05, 5.5], [X(o), .05, 7.4]], 'body-2', { r: .06 }); }); k.tag('Matriz', [0, .9, -2.9], 0); k.tag('Colas', [3.4, .4, 3.8], 0);
    const pool = Array.from({ length: 64 }, () => k.pkt('p1', .42));
    return (s, v) => {
      let n = 0; const put = (f: Trama, x: number, y: number, z: number, bad = false) => { const m = pool[n++]; if (!m) return; m.visible = true; m.position.set(x, y, z); k.tint(m, bad ? 'bad' : TONES[f.i], 1, .3); };
      s.in.forEach((f, i) => { if (f) put(f, lerp(-6.4, -3.7, f.u), .5, Z(i)); });
      const at = (f: Trama, zEnd: number) => { const a = X(f.o) + 3.7, b = zEnd - Z(f.i), d = f.u * (a + b); return d < a ? [-3.7 + d, Z(f.i)] : [X(f.o), Z(f.i) + d - a]; };
      s.q.forEach(q => q.forEach((f, j) => { const z = 5.2 - j * .4; if (f.u < 1) { const p = at(f, z); f.z = p[1]; put(f, p[0], .35, p[1]); } else { f.z += (z - f.z) * .2; put(f, X(f.o), .25, f.z); } }));
      s.go.forEach(f => put(f, X(f.o), .25, lerp(5.2, 7.4, f.u))); s.drop.forEach(f => put(f, X(f.o), 1.6 - f.u * 1.6 + Math.sin(f.u * 3) * .8, 2.2, true));
      while (n < pool.length) pool[n++].visible = false;
      const live = s.q.flat().filter(f => f.u < 1); rows.forEach((r, i) => r.tint(live.some(f => f.i === i) ? TONES[i] : 'line')); cols.forEach((c, o) => c.tint(live.some(f => f.o === o) ? 'ink-2' : 'line')); slots.forEach(l => l.forEach((m, j) => { m.visible = j < v.buf; }));
    };
  },
});

type Link = [a: number, b: number];
const TOPO: Record<string, { p: [number, number][]; l: Link[] }> = { tri: { p: [[50, 20], [26, 62], [74, 62]], l: [[0, 1], [1, 2], [0, 2]] }, malla: { p: [[28, 20], [72, 20], [72, 64], [28, 64]], l: [[0, 1], [1, 2], [2, 3], [0, 3], [0, 2], [1, 3]] } };
/** Enlaces que deja activos el árbol de expansión: los del camino más corto a la raíz, que es el switch 1. */
export function tree(n: number, l: Link[], dead: number): Set<number> {
  const seen = new Set([0]), use = new Set<number>(); let edge = [0];
  while (edge.length) { const next: number[] = []; for (const a of edge) l.forEach(([x, y], i) => { const b = x === a ? y : y === a ? x : -1; if (b < 0 || i === dead || seen.has(b)) return; seen.add(b); use.add(i); next.push(b); }); edge = next; }
  void n; return use;
}
interface Copia { l: number; to: number; u: number }
export interface Bucle { f: Copia[]; pc: number[]; hits: number[]; acc: number; t: number; dead: number; peak: number }
const MAX = 600;
export function bucleStep(s: Bucle, dt: number, topo: string, stp: boolean) {
  const { p, l } = TOPO[topo], on = stp ? tree(p.length, l, s.dead) : new Set(l.map((_, i) => i).filter(i => i !== s.dead)), keep: Copia[] = []; s.t += dt;
  for (const f of s.f) {
    if (!on.has(f.l)) continue; f.u += dt * 1.5; if (f.u < 1) { keep.push(f); continue; }
    s.hits[f.to]++; s.pc[f.to] = 1; l.forEach(([a, b], i) => { if (i !== f.l && on.has(i) && (a === f.to || b === f.to) && keep.length < MAX) keep.push({ l: i, to: a === f.to ? b : a, u: (f.u - 1) }); });
  }
  s.f = keep; s.peak = Math.max(s.peak, keep.length); s.pc = s.pc.map(x => Math.max(0, x - dt * 3));
}
const emitir = (s: Bucle, topo: string, stp: boolean) => { const { p, l } = TOPO[topo], on = stp ? tree(p.length, l, s.dead) : null; s.pc[0] = 1; l.forEach(([a, b], i) => { if (i !== s.dead && (!on || on.has(i)) && (a === 0 || b === 0)) s.f.push({ l: i, to: a === 0 ? b : a, u: 0 }); }); };
export const TORMENTA = viz<Bucle>({
  alt: 'Switches unidos en círculo. Una sola difusión da vueltas y se copia sin parar.', h: 470, hm: 420,
  ctl: [
    { k: 'pick', id: 'topo', label: 'Cableado', opts: [['tri', 'Tres switches en triángulo'], ['malla', 'Cuatro switches, todos con todos']], v: 'malla', reset: true }, { k: 'flag', id: 'stp', label: 'Árbol de expansión (STP)', v: false },
    { k: 'do', id: 'send', label: 'Enviar una difusión', run: (s, v) => emitir(s, v.topo, v.stp) }, { k: 'do', id: 'cut', label: 'Cortar o reparar un enlace', run: s => { s.dead = s.dead < 0 ? 0 : -1; } },
  ],
  init: v => { const s: Bucle = { f: [], pc: Array(4).fill(0), hits: Array(4).fill(0), acc: 0, t: 0, dead: -1, peak: 0 }; if (v) emitir(s, v.topo, v.stp); return s; },
  tick: (s, dt, v) => bucleStep(s, dt, v.topo, v.stp),
  out: s => [['Copias circulando', s.f.length >= MAX * .98 ? `más de ${MAX}` : nf(s.f.length)], ['Copias recibidas', nf(s.hits.reduce((a, b) => a + b, 0))]],
  say: (s, v) => v.stp ? (s.dead < 0 ? 'El protocolo deja enlaces en espera, los punteados, hasta que no queda ningún círculo. Cada switch recibe la difusión una sola vez. Corta un enlace y observa.' : 'El enlace 1–2 está cortado. Uno de los que esperaban entró en servicio y la red sigue unida. En un equipo real esto tarda entre 1 y 50 segundos, según la versión.') : s.f.length > 300 ? 'Una sola difusión se convirtió en cientos. La trama Ethernet no tiene un contador que la detenga: esto sigue hasta que alguien desconecta un cable.' : s.f.length ? (v.topo === 'tri' ? 'En un triángulo, dos copias giran para siempre, una en cada sentido. No crecen, pero tampoco se van. Cada nueva difusión suma dos más.' : 'Cada switch copia la trama por todos los demás enlaces. Con dos salidas posibles, la cantidad se duplica en cada salto.') : 'La red está en silencio. Envía una difusión.',
  draw(g, s, v) {
    const { p, l } = TOPO[v.topo], on = v.stp ? tree(p.length, l, s.dead) : null, hot = s.f.length;
    l.forEach(([a, b], i) => { const cut = i === s.dead, wait = on && !on.has(i); g.line(p[a][0], p[a][1], p[b][0], p[b][1], cut ? 'bad' : wait ? 'line' : hot > 200 ? 'bad' : 'ink-2', cut || wait ? 2 : 3 + Math.min(6, hot / 60), cut ? [3, 9] : wait ? [7, 7] : [], cut ? .7 : 1); });
    const show = s.f.length > 260 ? s.f.filter((_, i) => i % Math.ceil(s.f.length / 260) === 0) : s.f;
    for (const f of show) { const [a, b] = l[f.l], from = a === f.to ? b : a, u = clamp(f.u); g.dot(lerp(p[from][0], p[f.to][0], u), lerp(p[from][1], p[f.to][1], u), 5, { c: 'p2' }); }
    p.forEach(([x, y], i) => { const side = x < 50 || (x === 50) ? -1 : 1, dx = (x === 50 ? 14 : 14 * side) * (g.w < 560 ? 1.25 : 1); g.line(x, y, x + dx, y, 'line', 2); g.dev('pc', x + dx, y, '', { size: 34, on: s.pc[i] > .2, c: s.pc[i] > .2 ? 'p2' : undefined }); g.text(x + (dx > 0 ? -3.4 : 3.4) * (g.w < 560 ? 2 : 1), y - 7, `S${i + 1}`, { b: true, size: 13 }); g.dev('switch', x, y, '', { size: 46, on: true, c: hot > 200 ? 'bad' : undefined }); });
    g.rect(8, 86, 84, 4, { c: 'line', r: 4 }); g.rect(8, 86, (84 * Math.min(1, hot / MAX)), 4, { c: hot > 200 ? 'bad' : 'acc', r: 4 }); g.text(8, 95, 'Capacidad de los enlaces ocupada por copias', { al: 'left', size: 13, c: 'ink-2' });
  },
});
