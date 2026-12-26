import { clamp, nf, viz } from './viz';

const BITS = [1, 0, 1, 1, 0, 0, 1, 0, 1, 1];
/** Instante en que el bit `i` (desde 0) termina de llegar. */
export const arrives = (i: number, rate: number, trip: number) => (i + 1) / rate + trip;
export const CARRERA = viz<{ t: number }>({
  alt: 'Dos enlaces envían los mismos diez bits con distinto ancho de banda. Los bits avanzan a la misma velocidad en los dos.', h: 400, hm: 420,
  ctl: [
    { k: 'range', id: 'a', label: 'Ancho de banda del enlace 1', min: 1, max: 10, v: 1, fmt: n => `${n} bps`, reset: true }, { k: 'range', id: 'b', label: 'Ancho de banda del enlace 2', min: 1, max: 10, v: 2, fmt: n => `${n} bps`, reset: true },
    { k: 'range', id: 'trip', label: 'Tiempo de viaje', min: 1, max: 12, v: 3, fmt: n => `${n} s`, reset: true }, { k: 'do', id: 'again', label: 'Empezar de nuevo', run: s => { s.t = 0; } },
  ],
  init: () => ({ t: 0 }),
  tick(s, dt, v) { s.t += dt; if (s.t > arrives(9, Math.min(v.a, v.b), v.trip) + 3) s.t = 0; },
  out: (s, v) => { const f = (r: number) => { const T = arrives(9, r, v.trip); return s.t >= T ? `${nf(T, 1)} s` : `${BITS.filter((_, i) => s.t >= arrives(i, r, v.trip)).length} de 10`; }; return [['Reloj', `${nf(s.t, 1)} s`], ['Enlace 1, recibidos', f(v.a)], ['Enlace 2, recibidos', f(v.b)]]; },
  say(s, v) {
    const hi = Math.max(v.a, v.b), lo = Math.min(v.a, v.b), n = v.a > v.b ? 1 : 2;
    if (hi === lo) return 'Con el mismo ancho de banda, los dos enlaces son idénticos.';
    if (s.t < 1 / hi + v.trip) return 'Todos los puntos avanzan a la misma velocidad. Lo que cambia es la distancia entre uno y el siguiente.';
    if (s.t < arrives(9, hi, v.trip)) return `El enlace ${n} recibe más seguido, porque sus bits salieron más juntos.`;
    return s.t < arrives(9, lo, v.trip) ? `El enlace ${n} ya terminó. En el otro todavía están saliendo o viajando bits.` : `Enlace ${n}: ${nf(10 / hi, 1)} s para enviar y ${v.trip} s de viaje. El otro: ${nf(10 / lo, 1)} s para enviar y los mismos ${v.trip} s de viaje.`;
  },
  draw(g, s, v) {
    const x0 = 16, W = 68, small = g.w < 560;
    [v.a, v.b].forEach((r: number, k: number) => {
      const y = k ? 72 : 26, tone = k ? 'p2' : 'p1';
      g.text(x0, y - 15, `Enlace ${k + 1}: ${r} bps`, { al: 'left', b: true }); g.rect(x0, y - 5, W, 10, { c: 'bg', line: 'line', r: 8 });
      g.dev('server', 7, y, '', { size: small ? 34 : 44 }); g.dev('pc', 93, y, '', { size: small ? 34 : 44, on: s.t >= arrives(9, r, v.trip), c: tone });
      BITS.forEach((b, i) => {
        const out = (i + 1) / r, u = (s.t - out) / v.trip, got = u >= 1;
        if (u >= 0 && !got) { g.dot(x0 + W * u, y, small ? 8 : 11, { c: tone }); g.text(x0 + W * u, y, String(b), { size: small ? 11 : 13, c: 'bg', b: true, mono: true }); }
        const x = 50 + (i - 4.5) * (small ? 6.5 : 4.2); g.rect(x - (small ? 2.7 : 1.7), y + 9, small ? 5.4 : 3.4, 8, { c: got ? tone : undefined, line: 'line', r: 4 }); if (got) g.text(x, y + 13, String(b), { size: 13, c: 'bg', b: true, mono: true });
      });
    });
    g.line(x0, 49, x0 + W, 49, 'line', 1, [4, 4]);
  },
});

type P3 = [number, number, number];
const L = 10, N = 120, R = .42, MM = 5; // un par de 2 × R de separación; MM pasa de milímetros a unidades de la escena
/** Ruido relativo que capta cada hilo y diferencia entre los dos. `far`: distancia de la fuente, en milímetros. */
export function pickup(turns: number, far: number) {
  const z0 = -far / MM; let a = 0, b = 0; const da: number[] = [], db: number[] = [];
  for (let i = 0; i < N; i++) { const w = ((i + .5) / N) * turns * 2 * Math.PI, c = Math.cos(w), s = Math.sin(w), A = 1 / Math.hypot(R * c - z0, R * s), B = 1 / Math.hypot(-R * c - z0, -R * s); da.push(A); db.push(B); a += A / N; b += B / N; }
  return { a, b, da, db, diff: Math.abs(a - b) };
}
const REF = pickup(0, 4);
export const TRENZA = viz<{ t: number }>({
  alt: 'Dos hilos de un par, junto a un cable eléctrico. Esferas de distinto tamaño indican cuánto ruido capta cada tramo.', h: 460, hm: 330, cam: [-24, 34, 11], look: [0, 1, -.4],
  ctl: [
    { k: 'range', id: 'turns', label: 'Vueltas en este tramo', min: 0, max: 8, step: .5, v: 0, reset: true, fmt: (n = 0) => nf(n, n % 1 ? 1 : 0) }, { k: 'range', id: 'far', label: 'Distancia del cable eléctrico', min: 4, max: 14, v: 5, reset: true, fmt: n => `${n} mm` },
  ],
  parts: [{ id: 'src', name: 'Cable eléctrico', info: 'Una corriente fuerte crea un campo a su alrededor. El campo se debilita con la distancia.' }, { id: 'h1', name: 'Hilo 1', info: 'Lleva la señal. Capta más ruido en los tramos donde queda del lado del cable eléctrico.' }, { id: 'h2', name: 'Hilo 2', info: 'Lleva la señal invertida. Cuando el hilo 1 está cerca de la fuente, este está lejos, y al revés.' }],
  init: () => ({ t: 0 }), tick: (s, dt) => { s.t += dt; },
  out: (_s, v) => { const p = pickup(v.turns, v.far), q = (n: number) => `${nf((100 * n) / REF.b)}`; return [['Ruido en el hilo 1', q(p.b)], ['Ruido en el hilo 2', q(p.a)], ['Diferencia que ve el receptor', nf((100 * p.diff) / REF.b, 1)]]; },
  say(_s, v) {
    if (!v.turns) return 'Hilos paralelos: uno está siempre más cerca. Recibe más ruido en todo el recorrido y la resta no lo elimina.';
    return v.turns % 1 ? 'Falta media vuelta para completar el turno. En ese tramo, un hilo queda más expuesto que el otro.' : 'Vueltas completas: los dos hilos pasaron el mismo tiempo cerca y lejos. Recibieron el mismo ruido, y al restar desaparece.';
  },
  scene(k, _s, v) {
    const y = 1, z0 = -v.far / MM, at = (u: number, ph: number): P3 => { const w = u * v.turns * 2 * Math.PI + ph; return [-L / 2 + u * L, y + R * Math.sin(w), R * Math.cos(w)]; };
    const wire = (ph: number) => Array.from({ length: 161 }, (_, i) => at(i / 160, ph));
    k.path([[-L / 2, y, z0], [L / 2, y, z0]], 'bad', { r: .16, part: 'src' }); k.tag('Cable eléctrico', [L / 2 - 1.2, y, z0], .5);
    k.path(wire(Math.PI), 'p1', { r: .09, bend: true, seg: 260, part: 'h1' }); k.path(wire(0), 'body', { r: .09, bend: true, seg: 260, part: 'h2' });
    const p = pickup(v.turns, v.far), M = 20, q = 1 / (4 / MM - R); // tamaño relativo al peor caso
    // En `pickup`, el hilo A empieza del lado contrario a la fuente; aquí es el que nace con fase 0.
    const dots = Array.from({ length: M }, (_, i) => { const u = (i + .5) / M, j = Math.floor(u * N), r = (d: number) => .04 + .2 * clamp(d / q); return [k.ball(r(p.db[j]), 'p2', at(u, Math.PI), { flat: true, a: .75, part: 'h1' }), k.ball(r(p.da[j]), 'p2', at(u, 0), { flat: true, a: .75, part: 'h2' })]; });
    const go = [k.ball(.17, 'p1', [0, 0, 0], { glow: 1, flat: true }), k.ball(.17, 'ink', [0, 0, 0], { glow: .7, flat: true })];
    return s => { const u = (s.t * .12) % 1; go[0].position.set(...at(u, Math.PI)); go[1].position.set(...at(u, 0)); dots.flat().forEach((m, i) => { const w = 1 + .12 * Math.sin(s.t * 7 + Math.floor(i / 2) * .6); m.scale.set(w, w, w); }); };
  },
});
