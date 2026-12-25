import { clamp, ease, nf, viz } from './viz';

type P3 = [number, number, number];
const W: P3[] = [[-6, 3.3, 0], [-6, 2.35, 0], [-6, 1.4, 0], [-6, .5, 0], [-2.6, .5, 0], [2, 1.4, 0], [6, .5, 0], [6, 3.3, 0]];
export const CAPAS = viz({
  alt: 'Dos equipos con sus cuatro capas, un switch y un router en el medio. Un mensaje baja, viaja y sube.', h: 520, hm: 320, cam: [10, 16, 19], look: [0, 1.7, 0],
  steps: [
    { t: 'Aplicación', x: 'El navegador escribe un pedido. Son solo datos: todavía no sabe por dónde van a viajar ni le importa.', d: 1.5 },
    { t: 'Transporte', x: 'TCP agrega su encabezado, con los puertos. Dice a qué programa pertenecen los datos.', d: 2 },
    { t: 'Internet', x: 'IP agrega otro, con las direcciones de los dos extremos. Dice a qué equipo van.', d: 2 },
    { t: 'Acceso a la red', x: 'Ethernet lo mete en una trama azul, con la dirección del próximo equipo. Ya se puede convertir en señales.', d: 2 },
    { t: 'El switch', x: 'Lee la envoltura de afuera y nada más. No sabe que adentro hay una dirección IP.', d: 2.6 },
    { t: 'El router', x: 'Quita la trama azul, lee la dirección IP y arma una trama nueva, naranja, para el tramo siguiente. El interior queda igual.', d: 4 },
    { t: 'Llegada', x: 'El servidor recibe la trama. Cada capa quita su envoltura y entrega el resto a la de arriba.', d: 2.6 },
    { t: 'De nuevo, solo datos', x: 'La aplicación recibe exactamente lo que se envió. Cada capa conversó con su igual del otro extremo, sin saber nada de las demás.', d: 4 },
  ],
  scene(k) {
    const NAMES = ['Acceso a la red', 'Internet', 'Transporte', 'Aplicación'], tone = ['p1', 'p3', 'p2', 'p4'] as const;
    const tower = (x: number, n: number, name: string) => { const m = Array.from({ length: n }, (_, i) => k.box([1.9, .12, 1.7], tone[i], [x, .12 + i * .95, 0], { a: .55 })); k.box([2.2, .1, 2], 'body', [x, 0, 0]); k.tag(name, [x, n * .95 + .35, 0], 0); return m; };
    const T = [tower(-6, 4, 'Tu equipo'), tower(-2.6, 1, 'Switch'), tower(2, 2, 'Router'), tower(6, 4, 'Servidor')]; NAMES.forEach((n, i) => k.tag(n, [-7.9, .25 + i * .95, 0], 0, tone[i]));
    k.path([[-5, .12, 0], [-3.6, .12, 0]], 'p1', { r: .05 }); k.path([[-1.6, .12, 0], [1, .12, 0]], 'p1', { r: .05 }); k.path([[3, .12, 0], [5, .12, 0]], 'p2', { r: .05 });
    const g = k.group(), core = k.box([.42, .3, .3], 'p4', [0, 0, 0], { to: g, glow: .25 }), tcp = k.box([.62, .46, .46], 'p2', [0, 0, 0], { to: g, a: .5 }), ip = k.box([.86, .62, .62], 'p3', [0, 0, 0], { to: g, a: .4 }), eth = k.box([1.14, .8, .8], 'p1', [0, 0, 0], { to: g, a: .32 }); void core;
    const size = (m: typeof tcp, q: number) => { m.visible = q > .02; m.scale.setScalar(.6 + .4 * ease(q)); };
    return (_s, _v, e) => {
      const i = e.step, q = e.k, from = W[Math.max(0, i - 1)], to = W[i]; let p: P3 = [0, 1, 2].map(c => from[c] + (to[c] - from[c]) * ease(clamp(q * 1.5))) as P3, a = 0, b = 0, c = 0, alt = false;
      if (i >= 1) a = i === 1 ? q : 1; if (i >= 2) b = i === 2 ? q : 1; if (i >= 3) c = i === 3 ? q : 1;
      if (i === 5) { const u = q * 3; p = u < 1 ? [-2.6 + 4.6 * ease(u), .5, 0] : [2, .5 + .9 * ease(Math.min(1, u - 1)) - (u > 2 ? .9 * ease(u - 2) : 0), 0]; c = u < 1 ? 1 : u < 1.5 ? 1 - (u - 1) * 2 : u < 2 ? 0 : u - 2; alt = u > 1.5; }
      if (i === 6) { p = [2 + 4 * ease(q), .5, 0]; alt = true; }
      if (i === 7) { p = [6, .5 + 2.8 * ease(q), 0]; c = 1 - clamp(q * 4); b = 1 - clamp(q * 4 - 1.3); a = 1 - clamp(q * 4 - 2.6); alt = true; }
      g.position.set(...p); size(tcp, a); size(ip, b); size(eth, c); k.tint(eth, alt ? 'p2' : 'p1', .32);
      const live: Record<number, [number, number][]> = { 0: [[0, 3]], 1: [[0, 2]], 2: [[0, 1]], 3: [[0, 0]], 4: [[1, 0]], 5: [[2, 0], [2, 1]], 6: [[3, 0]], 7: [[3, 0], [3, 1], [3, 2], [3, 3]] };
      T.forEach((t, x) => t.forEach((m, y) => { const on = live[i].some(l => l[0] === x && l[1] === y); k.tint(m, tone[y], on ? .9 : .3, on ? .25 : 0); }));
    };
  },
});

interface Msj { seq: number; from: number; at: number; lost: boolean; ack: boolean; done?: boolean }
export interface Ida { t: number; base: number; next: number; sent: Map<number, number>; got: Set<number>; acked: Set<number>; m: Msj[]; dup: number; re: number; deliv: number }
export const idaInit = (): Ida => ({ t: 0, base: 0, next: 0, sent: new Map(), got: new Set(), acked: new Set(), m: [], dup: 0, re: 0, deliv: 0 });
/** Envío con confirmación y ventana. `delay`: demora de ida; `to`: espera antes de repetir. En segundos. */
export function idaStep(s: Ida, dt: number, o: { win: number; delay: number; to: number; loss: number }) {
  s.t += dt; const send = (seq: number, ack: boolean) => s.m.push({ seq, from: s.t, at: s.t + o.delay, lost: Math.random() < o.loss, ack });
  while (s.next < s.base + o.win) { send(s.next, false); s.sent.set(s.next, s.t); s.next++; }
  for (const [q, t] of s.sent) if (s.t - t > o.to) { send(q, false); s.sent.set(q, s.t); s.re++; }
  for (const x of s.m) if (!x.done && s.t >= x.at) {
    x.done = true; if (x.lost) continue;
    if (!x.ack) { if (s.got.has(x.seq)) s.dup++; else { s.got.add(x.seq); s.deliv++; } send(x.seq, true); }
    else { s.sent.delete(x.seq); s.acked.add(x.seq); while (s.acked.has(s.base)) { s.acked.delete(s.base); s.base++; } }
  }
  s.m = s.m.filter(x => s.t - x.at < 9);
}
export const ESPERA = viz<Ida>({
  alt: 'Diagrama de tiempo: mensajes que van del emisor al receptor y confirmaciones que vuelven.', h: 440, hm: 400,
  ctl: [
    { k: 'range', id: 'win', label: 'Mensajes sin confirmar permitidos', min: 1, max: 8, v: 1 }, { k: 'range', id: 'loss', label: 'Pérdida', min: 0, max: 40, step: 5, v: 10, fmt: n => `${n} %` },
    { k: 'range', id: 'delay', label: 'Demora de ida', min: 2, max: 12, v: 6, fmt: n => `${n * 100} ms` }, { k: 'range', id: 'to', label: 'Espera antes de repetir', min: 4, max: 40, v: 18, fmt: n => `${n * 100} ms` },
  ],
  init: idaInit, tick: (s, dt, v) => idaStep(s, dt, { win: v.win, delay: v.delay / 10, to: v.to / 10, loss: v.loss / 100 }),
  out: s => [['Entregados', nf(s.deliv)], ['Por segundo', nf(s.deliv / Math.max(1, s.t), 1)], ['Repetidos', nf(s.re)], ['Duplicados que llegaron', nf(s.dup)]],
  say: (_s, v) => v.to < v.delay * 2 ? 'La espera es más corta que el viaje de ida y vuelta. El emisor se impacienta y repite mensajes que ya habían llegado. El número de cada uno permite al receptor descartar los duplicados.' : v.win === 1 ? 'Con un solo mensaje por vez, el enlace pasa casi todo el tiempo vacío, esperando la confirmación. Sube la cantidad permitida y mira los entregados por segundo.' : v.to > v.delay * 4 ? 'La espera es tan larga que cada pérdida deja el envío detenido un buen rato.' : 'Varios mensajes viajan a la vez. Al confirmarse el más antiguo, la ventana avanza y deja salir a otro.',
  draw(g, s) {
    const X = (t: number) => 94 - (s.t - t) * (g.w < 560 ? 17 : 10), a = 16, b = 82; g.text(3, 8, 'Emisor', { al: 'left', b: true }); g.text(3, 90, 'Receptor', { al: 'left', b: true }); g.line(3, a, 97, a, 'ink-2', 2); g.line(3, b, 97, b, 'ink-2', 2);
    for (const x of s.m) {
      const u = clamp((s.t - x.from) / Math.max(.01, x.at - x.from)), end = x.lost ? Math.min(u, .55) : u, y0 = x.ack ? b : a, y1 = x.ack ? a : b, xe = X(x.from + (x.at - x.from) * end), ye = y0 + (y1 - y0) * end; if (xe < 1) continue;
      g.line(X(x.from), y0, xe, ye, x.lost && u > .55 ? 'bad' : x.ack ? 'p3' : 'acc', 2, x.ack ? [5, 4] : []);
      if (x.lost && u > .55) g.text(xe, ye, '✕', { c: 'bad', b: true, size: 18 }); else if (u < 1) g.dot(xe, ye, 6, { c: x.ack ? 'p3' : 'acc' });
      if (!x.ack && X(x.from) > 2) g.text(X(x.from), a - 4.5, String(x.seq + 1), { size: 12, mono: true, b: true });
    }
    g.text(97, 96, 'el tiempo avanza hacia la derecha →', { al: 'right', size: 12, c: 'ink-2' });
  },
});
