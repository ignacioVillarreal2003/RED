import { Tone, clamp, ease, nf, rnd, viz } from './viz';

type P3 = [number, number, number];
const PC = '192.168.1.10', LAP = '192.168.1.11', PUB = '203.0.113.5', WEB = '198.51.100.20';
export const ADUANA = viz({
  alt: 'Una casa con dos equipos, un router y un servidor. Se ve cómo cambian las direcciones de cada paquete al cruzar.', h: 520, hm: 320, cam: [8, 32, 21], look: [-.5, .3, .3],
  steps: [
    { t: 'El paquete sale', x: 'La computadora pone su dirección privada como origen. En Internet esa dirección no sirve: la usan millones de casas.', d: 2 }, { t: 'El router lo reescribe', x: 'Cambia el origen por su dirección pública y elige un puerto libre. Anota el cambio en una tabla.', d: 2.4 },
    { t: 'Otro equipo, mismo puerto', x: 'La notebook usa el mismo puerto de origen. No importa: el router le asigna uno distinto y agrega otra fila.', d: 3.4 }, { t: 'El servidor contesta', x: 'Para él, los dos pedidos vinieron de la misma dirección. Solo cambia el puerto.', d: 2.4 },
    { t: 'La respuesta encuentra su camino', x: 'El router busca el puerto 40001 en la tabla, restaura la dirección privada y entrega. Sin esa fila no sabría a quién dársela.', d: 3 }, { t: 'Alguien llama desde afuera', x: 'Llega un paquete a un puerto que no está en la tabla. No hay a quién entregarlo y se descarta. No es un firewall, pero el efecto se parece.', d: 2.6 },
  ],
  out(_s, _v, e) { const a = e.step > 1 || (e.step === 1 && e.k > .5), b = e.step > 2 || (e.step === 2 && e.k > .6); return [['Fila 1', a ? `${PC}:50000 ↔ :40001` : 'vacía'], ['Fila 2', b ? `${LAP}:50000 ↔ :40002` : 'vacía']]; },
  scene(k) {
    k.box([7.6, .06, 6.6], 'soft', [-4.6, -.03, .3], { r: .02 }); k.tag('Red privada', [-7.4, .1, 3.2], 0); k.tag('Internet', [4, .1, 3.2], 0); k.dev('pc', [-6.8, 0, -1.3], `Computadora`); k.dev('laptop', [-6.6, 0, 1.9], 'Notebook'); const r = k.dev('router', [-.9, 0, .2], 'Router', { s: 1.35 }), w = k.dev('server', [7, 0, .2], 'Servidor');
    const wall = k.box([.1, 1.9, 6.6], 'acc', [-.9, .95, .3], { a: .13, r: 0 }); void wall;
    const A: P3[] = [[-6.6, .12, -1.3], [-3.4, .12, -1.3], [-.9, .12, .2]], B: P3[] = [[-6.3, .12, 1.9], [-3.4, .12, 1.9], [-.9, .12, .2]], C: P3[] = [[-.9, .12, .2], [7, .12, .2]], pa = k.path(A, 'body-2', { r: .05 }), pb = k.path(B, 'body-2', { r: .05 }), pc = k.path(C, 'body-2', { r: .05 });
    const m1 = k.pkt('p1', .55), m2 = k.pkt('p3', .55), t1 = k.tag('', m1, .62), t2 = k.tag('', m2, 1.5);
    const trip = (m: typeof m1, t: typeof t1, p: typeof pa, u: number, priv: string, port: string, c: Tone) => { if (u < 1) { k.go(m, p, u, .3); t.set(`de ${priv}`, c); } else { k.go(m, pc, u - 1, .3); t.set(`de ${PUB}:${port}`, 'p2'); } k.tint(m, u < 1 ? c : 'p2', 1, .35); };
    return (_s, _v, e) => {
      const q = ease(e.k), i = e.step; m1.visible = m2.visible = false; r.tint(i === 1 && e.k > .3 && e.k < .8 ? 'p2' : i === 5 && e.k > .55 ? 'bad' : undefined); w.tint(i === 3 && e.k < .3 ? 'p3' : undefined);
      if (i === 0) trip(m1, t1, pa, q * .92, `${PC}:50000`, '40001', 'p1'); if (i === 1) trip(m1, t1, pa, .92 + q * .75, `${PC}:50000`, '40001', 'p1'); if (i === 2) { trip(m1, t1, pa, clamp(1.67 + q * .3, 0, 1.97), PC, '40001', 'p1'); trip(m2, t2, pb, q * 1.75, `${LAP}:50000`, '40002', 'p3'); }
      if (i === 3) { k.go(m1, pc, 1 - q * .55, .3); k.go(m2, pc, 1 - Math.max(0, q - .18) * .55, .3); t1.set(`para ${PUB}:40001`, 'p2'); t2.set(q < .4 ? '' : `para ${PUB}:40002`, 'p2'); k.tint(m1, 'p2', 1, .35); k.tint(m2, 'p2', 1, .35); if (q < .18) m2.visible = false; }
      if (i === 4) { const u = q * 1.45; if (u < .45) { k.go(m1, pc, .45 - u, .3); t1.set(`para ${PUB}:40001`, 'p2'); k.tint(m1, 'p2', 1, .35); } else { k.go(m1, pa, 1 - (u - .45), .3); t1.set(`para ${PC}:50000`, 'p1'); k.tint(m1, 'p1', 1, .35); } }
      if (i === 5) { k.go(m1, pc, clamp(1 - q, .06, 1), .3); t1.set(e.k < 1 ? `para ${PUB}:3389` : 'descartado', 'bad'); k.tint(m1, 'bad', e.k < 1 ? 1 : .4, .35); } void WEB;
    };
  },
});

interface Ev { t: number; k: 'vivo' | 'ok' | 'no' }
export interface Puerta { t: number; seen: number; next: number; msg: number; ev: Ev[]; ok: number; no: number; ka: number }
export const puertaInit = (): Puerta => ({ t: 0, seen: 0, next: 0, msg: 18, ev: [], ok: 0, no: 0, ka: 0 });
/** El tiempo está en segundos reales. La fila de la tabla vence si nadie envía desde adentro. */
export function puertaStep(s: Puerta, dt: number, o: { every: number; limit: number }) {
  s.t += dt; if (s.t >= s.next) { s.next = s.t + o.every; s.seen = s.t; s.ka++; s.ev.push({ t: s.t, k: 'vivo' }); }
  if (s.t >= s.msg) { s.msg = s.t + rnd(12, 50); const open = s.t - s.seen < o.limit; if (open) s.ok++; else s.no++; s.ev.push({ t: s.t, k: open ? 'ok' : 'no' }); } s.ev = s.ev.filter(e => s.t - e.t < 260);
}
export const PUERTA = viz<Puerta>({
  alt: 'La fila de la tabla NAT como una puerta que se cierra sola, con los mensajes que llegan desde afuera.', h: 430, hm: 420,
  ctl: [{ k: 'range', id: 'every', label: 'La aplicación da señales cada', min: 5, max: 180, step: 5, v: 60, fmt: n => `${n} s` }, { k: 'range', id: 'limit', label: 'El router olvida después de', min: 10, max: 180, step: 5, v: 30, fmt: n => `${n} s` }],
  init: puertaInit, tick: (s, dt, v) => puertaStep(s, dt * 14, { every: v.every, limit: v.limit }),
  out: (s, v) => [['Mensajes que entraron', nf(s.ok)], ['Mensajes perdidos', nf(s.no)], ['Señales por hora', nf(3600 / v.every)]],
  say: (_s, v) => v.every > v.limit ? `La aplicación calla ${v.every} segundos, pero el router olvida a los ${v.limit}. En ese hueco, los mensajes que llegan de afuera no encuentran la fila. Es una causa común de notificaciones que llegan tarde.` : v.every < v.limit / 3 ? 'Nunca se pierde nada, pero la radio del teléfono se despierta muchas veces por hora. Eso se paga con batería.' : 'Cada señal reinicia la cuenta antes de que termine. La puerta sigue abierta con el mínimo esfuerzo.',
  draw(g, s, v) {
    const m = g.w < 560, left = clamp(1 - (s.t - s.seen) / v.limit), y = 22; g.line(15, y, 50, y, 'line', 3); g.line(50, y, 85, y, 'line', 3); g.dev('phone', 12, y, 'Teléfono', { on: true }); g.dev('cloud', 88, y, 'Servidor', {}); g.dev('router', 50, y, left > 0 ? 'Puerta abierta' : 'Puerta cerrada', { on: true, c: left > 0 ? 'ok' : 'bad', size: 54 });
    const c = Math.max(1, m ? 22 : 16); g.rect(50 - c / 2, 41, c, 2.6, { c: 'line', r: 4 }); g.rect(50 - c / 2, 41, c * left, 2.6, { c: left > .3 ? 'ok' : 'p2', r: 4 });
    for (const e of s.ev) { const u = (s.t - e.t) / 9; if (u > 1) continue; if (e.k === 'vivo') { const x = 15 + 70 * u; g.dot(x, y, 6, { c: 'p1' }); } else { const x = 85 - (e.k === 'ok' ? 70 : 31) * u; g.dot(x, y, 7, { c: e.k === 'ok' ? 'p2' : 'bad', a: e.k === 'no' && u > .85 ? .4 : 1 }); } }
    const T = 240, X = (t: number) => 96 - ((s.t - t) / T) * 92, by = 66; g.text(4, 54, 'Últimos 4 minutos', { al: 'left', b: true, c: 'ink-2' }); g.rect(4, by - 4, 92, 8, { c: 'bad', a: .22, r: 4 });
    for (const e of s.ev.filter(q => q.k === 'vivo')) { const a = Math.max(4, X(e.t)), b = Math.min(96, X(Math.min(s.t, e.t + v.limit))); if (b > a) g.rect(a, by - 4, b - a, 8, { c: 'ok', r: 2 }); }
    for (const e of s.ev) { const x = X(e.t); if (x < 4) continue; if (e.k === 'vivo') g.line(x, by - 6, x, by + 6, 'p1', 2.5); else { g.line(x, by + 6, x, by + 13, e.k === 'ok' ? 'p2' : 'bad', 2); g.dot(x, by + 14, 6, { c: e.k === 'ok' ? 'p2' : 'bad' }); if (e.k === 'no') g.text(x, by + 14.2, '✕', { c: 'bg', size: 10, b: true }); } }
    ([['señal', 'p1'], ['entró', 'p2'], ['perdido', 'bad']] as [string, Tone][]).forEach(([t, q], i) => { const x = 5 + i * (m ? 24 : 12); g.dot(x, 94, 5, { c: q }); g.text(x + (m ? 3 : 1.6), 94, t, { al: 'left', size: 13, c: 'ink-2' }); });
  },
});
