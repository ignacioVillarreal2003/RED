import { clamp, nf, viz } from './viz';

interface Seg { n: number; t: number; lost: boolean; re: boolean; done?: boolean }
export interface Carrera { t: number; next: number; n: number; tcp: Seg[]; udp: Seg[]; re: { n: number; at: number }[]; got: Set<number>; exp: number; ugot: Set<number>; ulost: Set<number>; stall: number; base: number }
export const SLOTS = 24, TRAVEL = 2.2;
export const carreraInit = (): Carrera => ({ t: 0, next: 0, n: 0, tcp: [], udp: [], re: [], got: new Set(), exp: 0, ugot: new Set(), ulost: new Set(), stall: 0, base: 0 });
/** Los dos protocolos envían lo mismo y sufren las mismas pérdidas. TCP repite; UDP sigue. */
export function carreraStep(s: Carrera, dt: number, o: { loss: number; wait: number }) {
  s.t += dt; if (s.t > s.next && s.n < SLOTS) { s.next = s.t + .42; const lost = Math.random() < o.loss; s.tcp.push({ n: s.n, t: s.t, lost, re: false }); s.udp.push({ n: s.n, t: s.t, lost, re: false }); s.n++; }
  for (const r of s.re) if (s.t >= r.at) { s.tcp.push({ n: r.n, t: s.t, lost: Math.random() < o.loss, re: true }); r.at = Infinity; } s.re = s.re.filter(r => r.at < Infinity);
  for (const p of s.tcp) if (!p.done) { if (p.lost && s.t - p.t > TRAVEL * .55) { p.done = true; s.re.push({ n: p.n, at: p.t + TRAVEL * (1 + o.wait) }); } else if (s.t - p.t > TRAVEL) { p.done = true; s.got.add(p.n); } }
  for (const p of s.udp) if (!p.done) { if (p.lost && s.t - p.t > TRAVEL * .55) { p.done = true; s.ulost.add(p.n); } else if (s.t - p.t > TRAVEL) { p.done = true; s.ugot.add(p.n); } }
  while (s.got.has(s.exp)) s.exp++; if (s.got.size > s.exp) s.stall += dt; s.tcp = s.tcp.filter(p => !p.done); s.udp = s.udp.filter(p => !p.done);
  if (s.exp >= SLOTS && !s.tcp.length && !s.udp.length) { s.base += dt; if (s.base > 4) Object.assign(s, carreraInit()); }
}
export const CARRILES = viz<Carrera>({
  alt: 'Dos carriles con los mismos datos y las mismas pérdidas, uno con TCP y otro con UDP.', h: 520, hm: 330, cam: [-14, 40, 22], look: [-.7, 0, 0],
  ctl: [{ k: 'range', id: 'loss', label: 'Pérdida', min: 0, max: 40, step: 5, v: 15, fmt: n => `${n} %`, reset: true }, { k: 'range', id: 'wait', label: 'Demora en notar la pérdida', min: 1, max: 4, v: 2, fmt: n => `${n} viajes`, reset: true }],
  init: carreraInit, tick: (s, dt, v) => carreraStep(s, dt, { loss: v.loss / 100, wait: v.wait }),
  out: s => [['TCP: entregados a la aplicación', `${s.exp} de ${SLOTS}`], ['TCP: retenidos', String(s.got.size - s.exp)], ['TCP: tiempo detenido', `${nf(s.stall, 1)} s`], ['UDP: entregados', `${s.ugot.size} de ${SLOTS}`], ['UDP: perdidos', String(s.ulost.size)]],
  say: s => s.exp >= SLOTS ? `Terminaron los dos. TCP entregó todo${s.stall > 0 ? `, con ${nf(s.stall, 1)} segundos de pausa` : ''}. UDP ${s.ulost.size ? `dejó ${s.ulost.size} huecos y nunca se detuvo` : 'también, porque esta vez no hubo pérdidas'}.` : s.got.size > s.exp ? `Al carril de TCP le falta el ${s.exp + 1}. Los siguientes ya llegaron, pero esperan: la aplicación los tiene que recibir en orden. UDP entrega lo que llega.` : s.ulost.size ? 'UDP tiene huecos que nadie va a llenar. En una llamada es un chasquido. En un archivo sería un archivo roto.' : 'Los dos carriles llevan lo mismo. Espera a que se pierda algo.',
  scene(k) {
    const Z = [-2.3, 2.3], lane = Z.map((z, i) => { k.box([9, .08, 1.5], 'soft', [-2.6, -.02, z], { r: .02 }); k.dev('laptop', [-7.9, 0, z], i ? 'UDP' : 'TCP', { s: 1.1 }); return k.path([[-7.2, .1, z], [1.9, .1, z]], 'body-2', { r: .03 }); }), g = k.grid(SLOTS * 2, [.62, 1, .52]), pk = Z.map(() => Array.from({ length: 12 }, () => { const m = k.pkt('p1', .46); return { m, t: k.tag('', m, .5) }; })); k.tag('Aplicación', [4.7, .9, -4.1], 0); k.tag('Aplicación', [4.7, .9, .7], 0);
    return s => {
      Z.forEach((z, j) => { for (let i = 0; i < SLOTS; i++) { const x = 2.7 + (i % 6) * .76, zz = z - .95 + Math.floor(i / 6) * .64, st = j ? (s.ugot.has(i) ? 'ok' : s.ulost.has(i) ? 'bad' : 'line') : i < s.exp ? 'ok' : s.got.has(i) ? 'p2' : i === s.exp && s.got.size > s.exp ? 'bad' : 'line', h = st === 'ok' ? .5 : st === 'p2' ? .34 : .08; g.set(j * SLOTS + i, [x, h / 2, zz], [1, h, 1], st); }
        const l = j ? s.udp : s.tcp; pk[j].forEach(({ m, t }, i) => { const p = l[i]; if (!p) { m.visible = false; return; } const u = clamp((s.t - p.t) / TRAVEL); k.go(m, lane[j], u, .25); if (p.lost && u > .42) { m.position.y -= (u - .42) * 4; k.tint(m, 'bad', 1, .3); } else k.tint(m, p.re ? 'p2' : 'p1', 1, .3); t.set(String(p.n + 1)); }); }); g.done();
    };
  },
});

export interface Sierra { w: number[]; th: number[]; h: [number, number][]; acc: number; sum: number[]; n: number; loss: number; q: number }
export const sierraInit = (): Sierra => ({ w: [2, 2], th: [64, 64], h: [], acc: 0, sum: [0, 0], n: 0, loss: 0, q: 0 });
/** Un viaje de ida y vuelta. `cap`: paquetes que caben en vuelo; `buf`: lugares en la cola; `mode`: qué es el segundo. */
export function sierraStep(s: Sierra, o: { cap: number; buf: number; mode: string }) {
  const second = o.mode !== 'solo' && (o.mode === 'udp' || s.n > 40); if (o.mode === 'udp') s.w[1] = o.cap * .7; else if (!second) s.w[1] = 0; else if (s.w[1] === 0) { s.w[1] = 2; s.th[1] = 64; }
  const tot = s.w[0] + s.w[1]; s.q = clamp(tot - o.cap, 0, o.buf); s.sum[0] += s.w[0] * Math.min(1, o.cap / tot); s.sum[1] += s.w[1] * Math.min(1, o.cap / tot); s.h.push([s.w[0], s.w[1]]); if (s.h.length > 180) s.h.shift(); s.n++;
  const drop = tot > o.cap + o.buf; if (drop) s.loss++;
  [0, 1].forEach(i => { if (i && (!second || o.mode === 'udp')) return; if (drop) { s.th[i] = Math.max(2, s.w[i] / 2); s.w[i] = s.th[i]; } else s.w[i] = s.w[i] < s.th[i] ? Math.min(s.th[i], s.w[i] * 2) : s.w[i] + 1; });
}
export const SIERRA = viz<Sierra>({
  alt: 'Gráfica en forma de sierra: cuántos paquetes deja en vuelo cada conexión a lo largo del tiempo.', h: 450, hm: 420,
  ctl: [{ k: 'pick', id: 'mode', label: 'Quién comparte el enlace', opts: [['solo', 'Una conexión TCP'], ['tcp', 'Dos conexiones TCP'], ['udp', 'TCP y un envío UDP que no cede']], v: 'tcp', reset: true }, { k: 'range', id: 'cap', label: 'Paquetes que caben en el camino', min: 20, max: 100, step: 5, v: 50 }, { k: 'range', id: 'buf', label: 'Lugares en la cola del router', min: 0, max: 60, step: 5, v: 15 }],
  init: sierraInit, tick(s, dt, v) { s.acc += dt * 9; while (s.acc >= 1) { s.acc--; sierraStep(s, v); } },
  out(s, v) { const l = s.h.slice(-90), a = l.reduce((x, h) => { const t = h[0] + h[1], k = Math.min(1, v.cap / Math.max(1, t)); return [x[0] + h[0] * k, x[1] + h[1] * k]; }, [0, 0]), T = v.cap * Math.max(1, l.length); return [['Uso del enlace', `${nf((100 * (a[0] + a[1])) / T)} %`], ['Conexión 1', `${nf((100 * a[0]) / T)} %`], ...(v.mode === 'solo' ? [] : [[v.mode === 'udp' ? 'Envío UDP' : 'Conexión 2', `${nf((100 * a[1]) / T)} %`] as [string, string]]), ['Pérdidas', nf(s.loss)]]; },
  say: (s, v) => s.n < 12 ? 'Arranque lento: empieza con poco y duplica en cada ida y vuelta, hasta que algo se pierde.' : v.mode === 'udp' ? 'UDP no escucha las pérdidas. TCP cede cada vez y se queda con las sobras. Por eso las aplicaciones serias sobre UDP agregan su propio control.' : v.mode === 'tcp' ? (s.n < 45 ? 'En un momento entra una segunda conexión.' : 'Suben de a uno y bajan a la mitad. La que tiene más pierde más en cada corte, y por eso las dos terminan cerca del reparto parejo sin haberse puesto de acuerdo.') : v.buf < v.cap * .3 ? 'Después de cada pérdida queda enviando la mitad y tarda en recuperarse. Con una cola pequeña, el enlace pasa ratos sin llenarse.' : 'La cola guarda reservas para mantener el enlace lleno mientras TCP se recupera. A cambio, cada paquete espera más.',
  draw(g, s, v) {
    const max = Math.max(v.cap + v.buf, ...s.h.flat(), 20) * 1.12, x0 = 6, W = 90, Y = (q: number) => 72 - (q / max) * 64, X = (i: number) => x0 + (W * i) / 180, m = g.w < 560;
    g.rect(x0, Y(v.cap + v.buf), W, Y(v.cap) - Y(v.cap + v.buf), { c: 'p2', a: .13, r: 0 }); g.line(x0, Y(v.cap), x0 + W, Y(v.cap), 'ink-2', 1.5, [6, 4]); g.line(x0, Y(v.cap + v.buf), x0 + W, Y(v.cap + v.buf), 'bad', 1.5, [6, 4]); g.line(x0, 72, x0 + W, 72, 'line', 1);
    if (s.h.length > 1) { if (v.mode !== 'solo') { g.poly(s.h.map((h, i) => [X(i), Y(h[0] + h[1])]), 'ink-2', 1.5, .7); g.poly(s.h.map((h, i) => [X(i), Y(h[1])]), 'p2', 2.6); } g.poly(s.h.map((h, i) => [X(i), Y(h[0])]), 'acc', 2.6); }
    g.text(x0 + W, Y(v.cap) + 3.2, 'enlace lleno', { al: 'right', size: 12, c: 'ink-2' }); g.text(x0 + W, Y(v.cap + v.buf) - 3, 'cola llena: se pierde', { al: 'right', size: 12, c: 'bad' });
    const y = 88, bw = 64, bx = 20; g.text(4, y, m ? 'Cable' : 'En el cable', { al: 'left', b: true, size: 13 }); g.rect(bx, y - 3.4, bw, 6.8, { c: 'line', r: 5 }); const t = s.w[0] + s.w[1], k = Math.min(1, v.cap / Math.max(1, t)); g.rect(bx, y - 3.4, (bw * s.w[0] * k) / v.cap, 6.8, { c: 'acc', r: 5 }); g.rect(bx + (bw * s.w[0] * k) / v.cap, y - 3.4, (bw * s.w[1] * k) / v.cap, 6.8, { c: 'p2', r: 5 }); g.rect(86, y - 3.4, 10, 6.8, { line: 'bad', r: 5 }); g.rect(86, y - 3.4, (10 * s.q) / Math.max(1, v.buf), 6.8, { c: 'bad', r: 5, a: .6 }); g.text(91, y + 7, 'cola', { size: 12, c: 'ink-2' });
  },
});
