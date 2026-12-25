import { clamp, lerp, nf, viz } from './viz';

type P3 = [number, number, number];
interface Dg { n: number; r: number; t: number; lost: boolean; done?: boolean }
interface Malla { p: Dg[]; next: number; t: number; last: number; got: number[]; ok: number; late: number; lost: number; max: number }
const VIA: P3[][] = [[[-3.4, 0, 0], [0, 0, -2.9], [3.4, 0, 0]], [[-3.4, 0, 0], [0, 0, 0], [3.4, 0, 0]], [[-3.4, 0, 0], [-1.6, 0, 3], [1.6, 0, 3], [3.4, 0, 0]]], TRIP = [2.6, 1.7, 4.1];
const free = (v: Record<string, unknown>) => [0, 1, 2].filter(i => v['r' + i]);
export const CAMINOS = viz<Malla>({
  alt: 'Paquetes numerados que cruzan una malla de routers por tres caminos distintos.', h: 500, hm: 340, cam: [16, 44, 18], look: [0, 0, .3],
  ctl: [
    { k: 'flag', id: 'r0', label: 'Camino de atrás', v: true }, { k: 'flag', id: 'r1', label: 'Camino directo', v: true }, { k: 'flag', id: 'r2', label: 'Camino largo', v: true },
    { k: 'pick', id: 'how', label: 'Reparto', opts: [['paq', 'Cada paquete por donde toque'], ['flujo', 'Toda la conversación por uno']], v: 'paq' }, { k: 'range', id: 'loss', label: 'Pérdida', min: 0, max: 30, step: 5, v: 0, fmt: n => `${n} %` },
  ],
  init: () => ({ p: [], next: 1, t: 0, last: 0, got: [], ok: 0, late: 0, lost: 0, max: 0 }),
  tick(s, dt, v) {
    s.t += dt; s.last += dt; const f = free(v);
    if (s.last > .55) { s.last = 0; if (f.length) s.p.push({ n: s.next, r: v.how === 'flujo' ? f.reduce((a, b) => (TRIP[a] < TRIP[b] ? a : b)) : f[Math.floor(Math.random() * f.length)], t: s.t, lost: Math.random() < v.loss / 100 }); s.next++; if (!f.length) s.lost++; }
    for (const p of s.p) if (!p.done) { const u = (s.t - p.t) / (TRIP[p.r] + 1.2); if (!v['r' + p.r] && u > .2 && u < .75) p.lost = true; if (p.lost && u > .5) { p.done = true; s.lost++; } else if (u >= 1) { p.done = true; s.ok++; if (p.n < s.max) s.late++; s.max = Math.max(s.max, p.n); s.got.unshift(p.n); s.got.length = Math.min(s.got.length, 9); } }
    s.p = s.p.filter(p => !p.done);
  },
  out: s => [['Orden de llegada', s.got.length ? [...s.got].reverse().join(' ') : '—'], ['Llegaron', nf(s.ok)], ['Fuera de orden', nf(s.late)], ['Perdidos', nf(s.lost)]],
  say: (_s, v) => !free(v).length ? 'No queda ningún camino. El router descarta los paquetes. IP no guarda nada para más tarde ni avisa a la aplicación.' : v.how === 'flujo' ? 'Todos van por el camino más corto que esté activo y llegan en orden. Corta ese camino: los que iban por él se pierden y los siguientes toman otro.' : free(v).length > 1 ? 'Cada router decide con lo que sabe en ese momento. Un paquete puede adelantarse a otro, porque su camino es más corto. IP no los ordena: eso queda para TCP.' : 'Con un solo camino, nadie se adelanta. Para IP sigue siendo casualidad, no una promesa.',
  scene(k) {
    k.dev('laptop', [-7, 0, 0], 'Origen'); k.dev('server', [7, 0, 0], 'Destino'); const at: [P3, string][] = [[[-3.4, 0, 0], 'R1'], [[0, 0, -2.9], 'R2'], [[0, 0, 0], 'R3'], [[-1.6, 0, 3], 'R4'], [[1.6, 0, 3], 'R5'], [[3.4, 0, 0], 'R6']]; at.forEach(([p, n]) => k.dev('router', p, n));
    k.path([[-6.4, .12, 0], [-3.4, .12, 0]], 'body-2', { r: .05 }); k.path([[3.4, .12, 0], [6.6, .12, 0]], 'body-2', { r: .05 }); const mid = VIA.map((r, i) => k.path(r.map(p => [p[0], .12, p[2]] as P3), (['p1', 'p3', 'p4'] as const)[i], { r: .05 }));
    const full = VIA.map(r => k.path([[-6.4, .5, 0], ...r.map(p => [p[0], .5, p[2]] as P3), [6.6, .5, 0]], 'line', { r: .001 })); full.forEach(f => { f.mesh.visible = false; });
    const pool = Array.from({ length: 14 }, () => { const m = k.pkt('p2', .42); return { m, t: k.tag('', m, .5) }; });
    return (s, v) => { mid.forEach((m, i) => m.tint(v['r' + i] ? (['p1', 'p3', 'p4'] as const)[i] : 'bad', v['r' + i] ? 1 : .2)); pool.forEach(({ m, t }, i) => { const p = s.p[i]; if (!p) { m.visible = false; return; } const u = (s.t - p.t) / (TRIP[p.r] + 1.2); k.go(m, full[p.r], clamp(u, 0, 1), .1); k.tint(m, p.lost ? 'bad' : (['p1', 'p3', 'p4'] as const)[p.r], 1, .35); t.set(String(p.n)); }); };
  },
});

export interface Frag { off: number; len: number }
/** Parte un paquete para que quepa. `len` son los datos, sin los 20 bytes del encabezado. */
export const partir = (l: Frag[], mtu: number): Frag[] => l.flatMap(f => { if (f.len + 20 <= mtu) return [f]; const max = Math.floor((mtu - 20) / 8) * 8, r: Frag[] = []; for (let o = 0; o < f.len; o += max) r.push({ off: f.off + o, len: Math.min(max, f.len - o) }); return r; });
interface Corte { t: number }
const mtus = (v: { m2: number; m3: number }) => [1500, v.m2, v.m3];
const etapas = (v: { size: number; m2: number; m3: number }) => { const a = [{ off: 0, len: v.size - 20 }], r = [a]; for (const m of mtus(v)) r.push(partir(r.at(-1)!, m)); return r.slice(1); };
export const MTU = viz<Corte>({
  alt: 'Un paquete atraviesa tres enlaces con distinto tamaño máximo y se divide en fragmentos.', h: 450, hm: 430,
  ctl: [
    { k: 'range', id: 'size', label: 'Tamaño del paquete', min: 100, max: 1500, step: 20, v: 1500, fmt: n => `${n} bytes` }, { k: 'range', id: 'm2', label: 'Máximo del enlace 2', min: 400, max: 1500, step: 20, v: 1400, fmt: n => `${n} bytes` }, { k: 'range', id: 'm3', label: 'Máximo del enlace 3', min: 400, max: 1500, step: 20, v: 580, fmt: n => `${n} bytes` },
    { k: 'flag', id: 'df', label: 'Prohibido fragmentar (DF)', v: false },
  ],
  init: () => ({ t: 0 }), tick: (s, dt) => { s.t += dt; },
  out(_s, v) { const f = etapas(v)[2], stop = v.df && v.size > Math.min(v.m2, v.m3); return stop ? [['Llegan', 'Nada'], ['Tamaño que sí pasa', `${Math.min(v.m2, v.m3)} bytes`]] : [['Llegan', f.length === 1 ? 'El paquete entero' : `${f.length} fragmentos`], ['Bytes de encabezado', nf(f.length * 20)], ['Se pierde todo si falla 1 de cada 100', `${nf(100 * (1 - .99 ** f.length), 1)} %`]]; },
  say(_s, v) { const f = etapas(v)[2], low = Math.min(v.m2, v.m3); return v.df && v.size > low ? `El router no puede partirlo ni enviarlo: lo descarta y avisa "el máximo aquí es ${v.size > v.m2 ? v.m2 : v.m3}". El origen vuelve a enviar con ese tamaño. Así trabajan hoy casi todos los equipos, y en IPv6 es la única forma.` : f.length === 1 ? 'Entra en los tres enlaces y nadie lo toca. Es el caso ideal.' : 'Los fragmentos no se vuelven a unir en el camino: solo los une el destino. Si falta uno, se descartan todos. El desplazamiento se cuenta de a 8 bytes, y por eso los tamaños no son redondos.'; },
  draw(g, s, v) {
    const m = g.w < 560, X = [7, 35, 63, 93], y = 14, st = etapas(v), low = [1500, v.m2, v.m3], stop = v.df ? [0, 1, 2].find(i => v.size > low[i]) ?? 9 : 9, cyc = (s.t * .32) % 1.25;
    for (let i = 0; i < 3; i++) { const h = 3 + (low[i] / 1500) * 13; g.line(X[i], y, X[i + 1], y, stop <= i ? 'line' : 'ink-2', h, [], .22); g.text((X[i] + X[i + 1]) / 2, y - 9.5, m ? `${low[i]}` : `máx. ${low[i]} bytes`, { size: 13, mono: m, c: 'ink-2' }); }
    const seg = Math.min(2, Math.floor(cyc * 3)), u = cyc * 3 - seg;
    if (cyc < 1) { if (seg < stop) { const l = st[seg], gap = 3; l.forEach((f, i) => { const w = Math.max(6, (f.len / 1500) * g.X(22)), x = g.X(lerp(X[seg], X[seg + 1], u)) + (i - (l.length - 1) / 2) * (w + gap); g.rect((x - w / 2) / g.w * 100, y - 2, w / g.w * 100, 4, { c: 'p2', r: 3 }); }); } else if (seg === stop) g.tag(lerp(X[stop], X[0], u), y + 6, `máximo ${low[stop]}`, 'bad'); }
    (['laptop', 'router', 'router', 'server'] as const).forEach((d, i) => g.dev(d, X[i], y, ['Origen', 'R1', 'R2', 'Destino'][i], { size: 42, c: i === stop ? 'bad' : undefined, on: i === stop }));
    const y0 = 40; ['Enlace 1', 'Enlace 2', 'Enlace 3'].forEach((t, i) => {
      const yy = y0 + i * 19; g.text(4, yy, t, { al: 'left', b: true, size: 14 }); if (stop <= i) { g.text(m ? 28 : 18, yy + 7, stop === i ? 'descartado: no cabe y no se puede partir' : 'no llega', { al: 'left', c: 'bad', size: 13 }); return; }
      const l = st[i], W = 92 - l.length * .8, x0 = 4, sc = W / (1500 + 20 * 6); let x = x0;
      for (const f of l) { const hw = Math.max(.9, 20 * sc), w = f.len * sc; g.rect(x, yy + 3.5, hw, 8, { c: 'ink', r: 2 }); g.rect(x + hw, yy + 3.5, w, 8, { c: 'p2', r: 2, a: .85 }); if (g.X(w) > 46) g.text(x + hw + w / 2, yy + 7.6, String(f.len), { c: 'bg', b: true, mono: true, size: 13 }); x += hw + w + .8; }
      if (l.length > 1) g.text(96, yy, `desde: ${l.map(f => f.off / 8).join(', ')}`, { al: 'right', mono: true, size: 12, c: 'ink-2' });
    });
    g.dot(5, 97, 4, { c: 'ink' }); g.text(6.5 + (m ? 1 : 0), 97, 'encabezado', { al: 'left', size: 12, c: 'ink-2' }); g.dot(m ? 33 : 20, 97, 4, { c: 'p2' }); g.text(m ? 35.5 : 21.5, 97, 'datos', { al: 'left', size: 12, c: 'ink-2' });
  },
});
