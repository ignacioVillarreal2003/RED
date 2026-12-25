import { LAND } from './land';
import { clamp, nf, rnd, viz } from './viz';

type LL = [lat: number, lon: number];
export const CITY: Record<string, [string, ...LL]> = {
  bue: ['Buenos Aires', -34.6, -58.4], mex: ['Ciudad de México', 19.4, -99.1], bog: ['Bogotá', 4.7, -74.1], scl: ['Santiago', -33.4, -70.7], mad: ['Madrid', 40.4, -3.7], mia: ['Miami', 25.8, -80.2], sao: ['São Paulo', -23.5, -46.6], tok: ['Tokio', 35.7, 139.7], syd: ['Sídney', -33.9, 151.2], jnb: ['Johannesburgo', -26.2, 28],
};
const rad = Math.PI / 180;
export const km = (a: LL, b: LL) => { const h = Math.sin(((b[0] - a[0]) * rad) / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(((b[1] - a[1]) * rad) / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };
/** Ida y vuelta mínima, en milisegundos. Los cables no van en línea recta: se suma un 40 %. */
export const rtt = (d: number, how: string) => (how === 'fibra' ? (2 * d * 1.4) / 200 : how === 'leo' ? (2 * (d * 1.15 + 1100)) / 300 : (4 * 36000) / 300);
const R = 3;
const xyz = (lat: number, lon: number, r = R): [number, number, number] => [r * Math.cos(lat * rad) * Math.sin(lon * rad), r * Math.sin(lat * rad), r * Math.cos(lat * rad) * Math.cos(lon * rad)];
const opts = (skip?: string) => Object.entries(CITY).filter(c => c[0] !== skip).map(([k, c]) => [k, c[0]] as [string, string]);

export const PLANETA = viz<{ u: number; trips: number }>({
  alt: 'Globo terráqueo con dos ciudades unidas por un cable submarino o por un satélite. Un pulso va y vuelve.', h: 520, hm: 430, cam: [0, 14, 13.5],
  ctl: [
    { k: 'pick', id: 'a', label: 'Desde', opts: opts(), v: 'bue', reset: true }, { k: 'pick', id: 'b', label: 'Hasta', opts: opts(), v: 'mad', reset: true },
    { k: 'pick', id: 'how', label: 'Camino', opts: [['fibra', 'Cable submarino'], ['leo', 'Satélites a 550 km'], ['geo', 'Satélite a 36 000 km']], v: 'fibra', reset: true },
  ],
  init: () => ({ u: 0, trips: 0 }),
  tick(s, dt, v) { const T = rtt(km(CITY[v.a].slice(1) as LL, CITY[v.b].slice(1) as LL), v.how); s.u += dt / clamp(T / 50, .8, 11); if (s.u >= 2) { s.u -= 2; s.trips++; } },
  out(s, v) {
    const d = km(CITY[v.a].slice(1) as LL, CITY[v.b].slice(1) as LL), T = rtt(d, v.how);
    return [['Distancia en línea recta', `${nf(d)} km`], ['Ida y vuelta mínima', `${nf(T)} ms`], ['Cronómetro', `${nf(Math.min(1, s.u / 2) * T)} ms`], ['Preguntas por segundo, de a una', nf(1000 / Math.max(T, 1), 1)]];
  },
  say: (s, v) => v.a === v.b ? 'Es la misma ciudad: elige un destino distinto.' : `${s.u < 1 ? 'La pregunta va' : 'La respuesta vuelve'}. ${v.how === 'fibra' ? 'La luz recorre unos 200 000 km por segundo dentro del vidrio. Ningún plan de Internet puede bajar este tiempo.' : v.how === 'leo' ? 'En el aire la luz va más rápido que en el vidrio, así que en distancias largas un satélite bajo puede ganarle al cable.' : 'El satélite está tan alto que da casi igual la distancia entre las ciudades: subir y bajar lo decide todo.'}`,
  scene(k, _s, v) {
    k.floor(false); const globe = k.group(); const ball = k.ball(R, 'soft', [0, 0, 0], { to: globe }); ball.castShadow = false; k.tint(ball, 'body-2');
    const n = LAND.length / 4, g = k.grid(n, [.05, .05, .05]); globe.add(g.mesh);
    for (let i = 0; i < n; i++) g.set(i, xyz(parseInt(LAND.slice(i * 4, i * 4 + 2), 36) - 90, parseInt(LAND.slice(i * 4 + 2, i * 4 + 4), 36) - 180, R + .01), [1.3, 1.3, 1.3], 'p3'); g.done(); g.mesh.castShadow = false;
    const [na, ...a] = CITY[v.a], [nb, ...b] = CITY[v.b], A = xyz(...(a as LL)), B = xyz(...(b as LL)), d = km(a as LL, b as LL);
    const slerp = (u: number, r: number): [number, number, number] => { const w = Math.max(d / 6371, 1e-4), p = Math.sin((1 - u) * w) / Math.sin(w), q = Math.sin(u * w) / Math.sin(w), x = A.map((c, i) => c * p + B[i] * q), m = Math.hypot(...x); return x.map(c => (c / m) * r) as [number, number, number]; };
    const pts = v.how === 'geo' ? [A, slerp(.5, 6.4), B] : Array.from({ length: 41 }, (_, i) => slerp(i / 40, v.how === 'fibra' ? R + .05 + (i % 40 ? .02 : 0) : R + (i % 40 ? .42 : .03)));
    const path = k.path(pts, 'acc', { r: .03, to: globe, bend: v.how !== 'geo', seg: 90, flat: true });
    const ta = k.tag(na, k.ball(.09, 'p2', A, { to: globe, glow: .5 }), .28), tb = k.tag(nb, k.ball(.09, 'p2', B, { to: globe, glow: .5 }), .28);
    if (v.how !== 'fibra') { const sats = v.how === 'geo' ? [.5] : [0, .25, .5, .75, 1]; for (const u of sats) k.box([.3, .12, .12], 'body', v.how === 'geo' ? slerp(.5, 6.4) : slerp(u, R + .42), { to: globe }); }
    const dot = k.ball(.12, 'p2', [0, 0, 0], { to: globe, glow: 1, flat: true }), m = slerp(.5, 1);
    globe.rotation.order = 'XYZ'; globe.rotation.y = -Math.atan2(m[0], m[2]); globe.rotation.x = Math.asin(m[1]) * .75;
    if (v.how === 'geo') k.near(1.15);
    return s => { dot.position.copy(path.at(s.u < 1 ? s.u : 2 - s.u)); for (const t of [ta, tb]) t.show(k.facing(t.at.getWorldPosition(dot.position.clone())) > -.05); };
  },
});

interface Osc { x: number; lvl: number; bits: number[]; y: number[]; phase: number; errs: number; total: number; acc: number; f: number; fb: number }
const PER = 24;
/** Un paso del canal: un filtro de primer orden, que es lo que hace un cable al que no le alcanza el ancho de banda. */
export const channel = (y: number, x: number, bw: number, rate: number) => y + (x - y) * (1 - Math.exp((-2 * Math.PI * bw) / rate / PER));
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.283 * Math.random());
export const OSCILOSCOPIO = viz<Osc>({
  alt: 'Osciloscopio: arriba, la señal que llega; abajo, el diagrama de ojo, con cientos de bits superpuestos.', h: 460, hm: 420,
  ctl: [
    { k: 'range', id: 'rate', label: 'Velocidad de envío', min: 10, max: 400, step: 10, v: 80, fmt: n => `${n} Mbps` },
    { k: 'range', id: 'bw', label: 'Ancho de banda del cable', min: 20, max: 200, step: 10, v: 100, fmt: n => `${n} MHz` },
    { k: 'range', id: 'noise', label: 'Ruido', min: 0, max: 60, step: 5, v: 10, fmt: n => `${n} %` },
  ],
  init: () => ({ x: 1, lvl: 0, bits: [], y: [], phase: 0, errs: 0, total: 0, acc: 0, f: 0, fb: 1 }),
  tick(s, dt, v) {
    s.acc += dt * PER * 9;
    while (s.acc >= 1) {
      s.acc--; if (s.phase % PER === 0) s.x = Math.random() < .5 ? 1 : -1;
      s.lvl = channel(s.lvl, s.x, v.bw, v.rate); s.bits.push(s.x); s.y.push(s.lvl + (gauss() * v.noise) / 100); s.phase = (s.phase + 1) % PER; if (s.y.length > PER * 260) { s.y.splice(0, PER); s.bits.splice(0, PER); }
    }
    // Aparte, muchos bits más, solo para contar errores.
    for (let i = 0; i < 60; i++) { const b = Math.random() < .5 ? 1 : -1; s.f += (b - s.f) * (1 - Math.exp((-2 * Math.PI * v.bw) / v.rate)); const seen = s.f + (gauss() * v.noise) / 100 > 0 ? 1 : -1; s.total++; if (seen !== b) s.errs++; }
    if (s.total > 6000) { s.total /= 2; s.errs /= 2; }
  },
  out: (s, v) => [['Bits leídos mal', s.total ? `${nf((100 * s.errs) / s.total, 1)} %` : '—'], ['Duración de cada bit', `${nf(1000 / v.rate, 1)} ns`], ['El cable tarda en cambiar de nivel', `${nf(350 / v.bw, 1)} ns`]],
  say(s, v) { const e = s.errs / Math.max(1, s.total); return e > .05 ? 'El ojo está cerrado: en el instante de leer, un 1 y un 0 pueden valer lo mismo. Este enlace no sirve.' : 350 / v.bw > 1000 / v.rate ? 'Cada bit dura menos de lo que el cable necesita para cambiar. Los niveles no llegan arriba ni abajo, y el ruido tiene menos camino por recorrer.' : v.noise > 35 ? 'La señal tiene tiempo de cambiar, pero el ruido es tan grande que a veces la empuja al otro lado.' : 'El ojo está abierto: hay un margen claro entre los dos niveles, y la lectura es segura.'; },
  draw(g, s, v) {
    const n = PER * (g.w < 560 ? 9 : 16), y = s.y.slice(-n), b = s.bits.slice(-n), Y1 = (q: number) => 22 - q * 11, Y2 = (q: number) => 72 - q * 15;
    g.text(3, 4, 'Señal que llega', { al: 'left', b: true, c: 'ink-2' }); g.line(3, 22, 97, 22, 'line', 1, [4, 4]);
    g.poly(b.map((q, i) => [3 + (94 * i) / n, Y1(q)]), 'ink-2', 1.5, .45); g.poly(y.map((q, i) => [3 + (94 * i) / n, Y1(q)]), 'acc', 2.2);
    g.text(3, 46, 'Diagrama de ojo', { al: 'left', b: true, c: 'ink-2' }); g.rect(3, 50, 94, 45, { line: 'line', r: 8 });
    const off = s.phase, all = s.y.length - off, m = Math.min(140, Math.floor(all / PER) - 2);
    for (let i = 0; i < m; i++) { const from = all - (i + 2) * PER; g.poly(Array.from({ length: PER * 2 + 1 }, (_, j) => [3 + (94 * j) / (PER * 2), clamp(Y2(s.y[from + j] ?? 0), 50, 95)]), 'acc', 1.2, .16); }
    g.line(3, 72, 97, 72, 'ink-2', 1, [4, 4]); for (const x of [48, 95]) g.line(x, 51, x, 94, 'p2', 2, [6, 4]);
    g.tag(48, 53, g.w < 560 ? 'lectura' : 'instante de lectura', 'p2'); void v; void rnd;
  },
});
