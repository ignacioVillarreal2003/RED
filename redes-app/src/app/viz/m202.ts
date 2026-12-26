import { clamp, nf, viz } from './viz';

/** Metros por microsegundo en el cable. */
const V = 200;
/** Peor caso: B empieza justo antes de que le llegue la señal de A. Tiempos en microsegundos. */
export function crash(m: number, bytes: number, mbps: number) {
  const trip = m / V, tx = (bytes * 8) / mbps, b0 = trip * .92, meet = (trip + b0) / 2, back = b0 + trip;
  return { trip, tx, b0, meet, at: meet / trip, back, sees: tx >= back };
}
export const CHOQUE = viz<{ t: number }>({
  alt: 'Un cable con un equipo en cada punta. Las señales avanzan, chocan cerca de B y el resultado vuelve hacia A. Debajo, el mismo recorrido dibujado contra el tiempo.', h: 480, hm: 500,
  ctl: [
    { k: 'range', id: 'm', label: 'Largo del cable', min: 200, max: 6000, step: 200, v: 2400, fmt: n => `${n} m`, reset: true }, { k: 'range', id: 'b', label: 'Tamaño de la trama', min: 16, max: 256, step: 16, v: 64, fmt: n => `${n} bytes`, reset: true },
    { k: 'pick', id: 'r', label: 'Velocidad', opts: [['10', '10 Mbps'], ['100', '100 Mbps']], v: '10', reset: true }, { k: 'do', id: 'again', label: 'Empezar de nuevo', run: s => { s.t = 0; } },
  ],
  init: () => ({ t: 0 }),
  tick(s, dt, v) { const c = crash(v.m, v.b, +v.r), end = Math.max(c.back, c.tx) * 1.15; s.t += (dt * end) / 9; if (s.t > end * 1.25) s.t = 0; },
  out(s, v) { const c = crash(v.m, v.b, +v.r); return [['Reloj', `${nf(s.t, 1)} µs`], ['A termina de enviar', `${nf(c.tx, 1)} µs`], ['La noticia llega a A', `${nf(c.back, 1)} µs`], ['¿A se entera?', c.sees ? 'Sí' : 'No']]; },
  say(s, v) {
    const c = crash(v.m, v.b, +v.r);
    if (s.t < c.b0) return s.t > c.tx ? 'A ya terminó de enviar toda la trama, y su señal ni siquiera llegó a B.' : 'A transmite. B escucha y oye silencio, porque la señal todavía está en camino.';
    if (s.t < c.meet) return 'B empieza a transmitir. No rompió ninguna regla: en su punta, el cable estaba libre.';
    if (s.t < c.back) return s.t > c.tx ? 'Hubo un choque, y la noticia vuelve hacia A. Pero A ya terminó, y nadie está escuchando.' : 'Chocaron al lado de B. La noticia tiene que recorrer todo el cable hasta A.';
    return c.sees ? 'A seguía transmitiendo cuando llegó la señal ajena. Se da cuenta, avisa y reintenta.' : 'A cree que todo salió bien. La trama se perdió y nadie la va a repetir en esta capa.';
  },
  draw(g, s, v) {
    const c = crash(v.m, v.b, +v.r), x0 = 14, W = 72, small = g.w < 560, X = (u: number) => x0 + W * clamp(u), y = 13;
    // Cada señal ocupa el tramo entre su frente y su cola.
    const seg = (t: number, t0: number, right: boolean): [number, number] => { const h = clamp((t - t0) / c.trip), q = clamp((t - t0 - c.tx) / c.trip); return right ? [q, h] : [1 - h, 1 - q]; };
    const A = seg(s.t, 0, true), B = s.t > c.b0 ? seg(s.t, c.b0, false) : [1, 1], lo = Math.max(A[0], B[0]), hi = Math.min(A[1], B[1]);
    g.rect(x0, y - 2.4, W, 4.8, { c: 'bg', line: 'line', r: 4 });
    if (A[1] > A[0]) g.rect(X(A[0]), y - 2.4, W * (A[1] - A[0]), 4.8, { c: 'p1', r: 2 }); if (B[1] > B[0]) g.rect(X(B[0]), y - 2.4, W * (B[1] - B[0]), 4.8, { c: 'p2', r: 2 });
    if (hi > lo) g.rect(X(lo), y - 2.4, W * (hi - lo), 4.8, { c: 'bad', r: 2 });
    const z = small ? 34 : 46, aware = c.sees && s.t >= c.back;
    g.dev('pc', 6, y, 'A', { size: z, on: s.t < c.tx || aware, c: aware ? 'bad' : 'p1' }); g.dev('pc', 94, y, 'B', { size: z, on: s.t > c.b0, c: 'p2' });
    // Diagrama de espacio y tiempo: el tiempo baja.
    const top = 32, H = 58, end = Math.max(c.back, c.tx) * 1.15, Y = (t: number) => top + H * (t / end), now = Math.min(s.t, end);
    g.rect(x0, top, W, H, { c: 'bg', line: 'line', r: 4 });
    const band = (t0: number, right: boolean, tone: 'p1' | 'p2') => { const p = (u: number, t: number): [number, number] => [X(right ? u : 1 - u), Y(Math.min(t, end))]; g.poly([p(0, t0), p(1, t0 + c.trip), p(1, t0 + c.trip + c.tx), p(0, t0 + c.tx)], tone, 0, .3, tone); g.line(...p(0, t0), ...p(1, t0 + c.trip), tone, 3); };
    band(0, true, 'p1'); band(c.b0, false, 'p2');
    g.dot(X(c.at), Y(c.meet), 7, { c: 'bad' });
    if (Y(c.tx) < top + H) g.line(x0, Y(c.tx), x0 + 6, Y(c.tx), 'p1', 4);
    const near = Math.abs(Y(c.tx) - Y(c.back)) < 6, up = c.tx < c.back;
    g.tag(x0 + (small ? 25 : 16), Y(c.tx) + (near ? (up ? -3 : 3) : 0), 'A termina', 'p1', 12); g.tag(x0 + (small ? 25 : 16), Y(c.back) + (near ? (up ? 3 : -3) : 0), 'Llega la noticia', 'bad', 12);
    g.line(x0, Y(now), x0 + W, Y(now), 'ink', 1.5, [5, 4]); g.text(6, top + 2, 'Tiempo', { size: 12, c: 'ink-2' }); g.text(6, top + 6.500, '↓', { size: 16, c: 'ink-2' });
    g.text(50, 95, `${nf(v.m)} m de cable`, { size: 13, c: 'ink-2' });
  },
});

type P3 = [number, number, number];
/** Una trama ocupa 8 turnos; un choque o el paso del token, 1. */
const LEN = 8, CAP = 12;
export interface Net { t: number; q: number[][]; bo: number[]; c: number[]; who: number; left: number; tok: number; hit: number[]; ok: number; sent: number; wait: number; worst: number; acc: number; last: 'tx' | 'hit' | 'tok' | '' }
export const netInit = (n: number): Net => ({ t: 0, q: Array.from({ length: n }, () => []), bo: Array(n).fill(0), c: Array(n).fill(0), who: -1, left: 0, tok: 0, hit: [], ok: 0, sent: 0, wait: 0, worst: 0, acc: 0, last: '' });
/** Avanza un turno. `load`: tramas que llegan, como parte de la capacidad del medio. */
export function netStep(s: Net, load: number, token: boolean, rnd = Math.random) {
  const n = s.q.length; s.t++; s.hit = [];
  for (const q of s.q) if (q.length < CAP && rnd() < load / (n * LEN)) q.push(s.t);
  const start = (i: number) => { const w = s.t - s.q[i][0]; s.who = i; s.left = LEN; s.sent++; s.wait += w; s.worst = Math.max(s.worst, w); };
  const run = () => { s.ok++; s.last = 'tx'; if (!--s.left) { s.q[s.who].shift(); s.c[s.who] = 0; s.bo[s.who] = 1; s.who = -1; } };
  if (s.who >= 0) return run();
  if (token) { s.tok = (s.tok + 1) % n; s.last = 'tok'; if (s.q[s.tok].length) start(s.tok); return; }
  const go: number[] = []; for (let i = 0; i < n; i++) if (s.q[i].length) { if (s.bo[i] > 0) s.bo[i]--; else go.push(i); }
  if (go.length === 1) { start(go[0]); run(); } else if (go.length) { s.last = 'hit'; s.hit = go; for (const i of go) { s.c[i]++; s.bo[i] = Math.floor(rnd() * 2 ** Math.min(s.c[i], 10)); } } else s.last = '';
}
export const ANILLO = viz<Net>({
  alt: 'Estaciones en círculo. Junto a cada una crece una torre con las tramas que esperan. Una esfera muestra quién tiene el turno.', h: 480, hm: 360, cam: [-20, 44, 16.5], look: [0, .4, 0],
  ctl: [
    { k: 'pick', id: 'mode', label: 'Método', opts: [['token', 'Con token'], ['comp', 'Compitiendo']], v: 'token', reset: true }, { k: 'range', id: 'n', label: 'Estaciones', min: 4, max: 12, v: 8, reset: true },
    { k: 'range', id: 'load', label: 'Tramas que llegan', min: 10, max: 120, step: 10, v: 40, fmt: n => `${n} % de la capacidad`, reset: true }, { k: 'range', id: 'sp', label: 'Velocidad', min: 1, max: 6, v: 2, fmt: n => `× ${n}` },
  ],
  init: v => netInit(v.n),
  tick(s, dt, v) { s.acc += dt * [0, 4, 10, 30, 90, 240, 600][v.sp]; while (s.acc >= 1) { s.acc--; netStep(s, v.load / 100, v.mode === 'token'); } },
  out: s => [['Medio aprovechado', s.t < 40 ? 'midiendo' : `${nf((100 * s.ok) / s.t)} %`], ['Espera promedio', s.sent ? `${nf(s.wait / s.sent)} turnos` : 'ninguna'], ['Peor espera', `${nf(s.worst)} turnos`], ['En cola', nf(s.q.reduce((a, q) => a + q.length, 0))]],
  say(s, v) {
    const full = s.q.filter(q => q.length >= CAP - 2).length;
    if (full > s.q.length / 2) return v.mode === 'token' ? 'Llegan más tramas de las que caben. Las torres crecen casi parejas: a todos les toca lo mismo.' : 'Llegan más tramas de las que caben, y parte del tiempo se va en choques y sorteos.';
    if (s.last === 'hit') return `Choque entre ${s.hit.length} estaciones. Cada una sortea cuánto esperar.`;
    if (s.who >= 0) return `La estación ${s.who + 1} transmite. Las demás esperan.`;
    return v.mode === 'token' ? 'El token pasa de una estación a la siguiente. Si no tiene nada para enviar, lo entrega enseguida.' : 'El medio está en silencio. La primera que tenga algo puede tomarlo.';
  },
  scene(k, s0, v) {
    const n = s0.q.length, R = 3.6, at = (i: number, r = R, y = 0): P3 => { const a = (i / n) * 2 * Math.PI; return [r * Math.sin(a), y, r * Math.cos(a)]; }, token = v.mode === 'token';
    if (token) k.ring(R * .72, .05, 'acc', [0, .1, 0], { flat: true }); else { k.cyl(.5, .3, 'body', [0, .15, 0]); k.tag('Medio compartido', [0, .3, 0], .6); }
    const wires = s0.q.map((_, i) => k.path([at(i, R - .4, .1), token ? at(i, R * .72, .1) : [0, .1, 0]], 'line', { r: .045 }));
    const st = s0.q.map((_, i) => { const p = at(i); k.tag(String(i + 1), [p[0], .5, p[2]], .35); return k.box([.7, .5, .7], 'body', [p[0], .25, p[2]]); });
    const tower = k.grid(n * CAP, [.42, .14, .42]), ball = k.ball(.22, token ? 'p2' : 'p1', [0, 0, 0], { glow: .8, flat: true });
    let pos = 0;
    return s => {
      for (let i = 0; i < n; i++) {
        const p = at(i, R + .95); for (let j = 0; j < CAP; j++) { const on = j < s.q[i].length; tower.set(i * CAP + j, [p[0], .1 + j * .17, p[2]], on ? [1, 1, 1] : [.001, .001, .001], j >= CAP - 3 ? 'bad' : 'p1'); }
        const hit = s.hit.includes(i), tx = s.who === i; k.tint(st[i], hit ? 'bad' : tx ? 'ok' : 'body'); wires[i].tint(hit ? 'bad' : tx ? 'ok' : 'line');
      }
      tower.done();
      if (token) { let d = s.tok - (pos % n); if (d < -n / 2) d += n; else if (d > n / 2) d -= n; pos = (pos + (v.sp > 3 ? d : d * .25) + n) % n; ball.position.set(...at(pos, R * .72, .25)); }
      else { ball.visible = s.who >= 0; if (s.who >= 0) ball.position.set(...at(s.who, (R - .4) * (1 - (LEN - s.left) / LEN), .3)); }
    };
  },
});
