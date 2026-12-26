import { clamp, viz } from './viz';

export type Way = 'up' | 'down' | 'half';
export const N = 16;
/** Tramos probados, en orden. Una prueba hasta el tramo `i` responde si la falla está más allá. */
export function probes(w: Way, f: number): { i: number; ok: boolean }[] {
  const o: { i: number; ok: boolean }[] = [], t = (i: number) => { const ok = i < f; o.push({ i, ok }); return ok; };
  if (w === 'up') { for (let i = 1; i < N; i++) if (!t(i)) break; }
  else if (w === 'down') { for (let i = N - 1; i > 0; i--) if (t(i)) break; }
  else { let a = 1, b = N; while (a < b) { const m = (a + b) >> 1; if (t(m)) a = m + 1; else b = m; } }
  return o;
}
/** Sospechosos que quedan después de `n` pruebas. */
export const range = (p: { i: number; ok: boolean }[], n: number): [number, number] => p.slice(0, n).reduce<[number, number]>(([a, b], x) => (x.ok ? [Math.max(a, x.i + 1), b] : [a, Math.min(b, x.i)]), [1, N]);
const WAYS: [Way, string][] = [['up', 'Desde la PC, de a uno'], ['down', 'Desde el servidor, de a uno'], ['half', 'Por la mitad']], DT = .8;
export const MITADES = viz<{ t: number }>({
  alt: 'Tres maneras de buscar el mismo tramo dañado entre dieciséis. Cada prueba tacha los tramos que quedan descartados. Partir por la mitad siempre necesita cuatro.', h: 450, hm: 500,
  ctl: [{ k: 'range', id: 'f', label: 'Tramo dañado', min: 1, max: N, v: 11, reset: true }, { k: 'do', id: 'rnd', label: 'Esconder al azar', run: (s, v) => { v.f = 1 + Math.floor(Math.random() * N); s.t = 0; } }, { k: 'do', id: 'again', label: 'Repetir', run: s => { s.t = 0; } }],
  init: () => ({ t: 0 }), tick(s, dt) { s.t = Math.min(s.t + dt, DT * (N + 1)); },
  out(_s, v) { return WAYS.map(([w, n]) => [n, probes(w, v.f).length + (probes(w, v.f).length === 1 ? ' prueba' : ' pruebas')] as [string, string]); },
  say(s, v) {
    const n = Math.floor(s.t / DT), l = WAYS.map(([w]) => probes(w, v.f).length); if (n < 1) return 'Hay 16 tramos entre la PC y el servidor, y uno está dañado. Las tres búsquedas empiezan juntas.';
    if (n < l[2]) return 'La búsqueda por mitades descarta la mitad de lo que queda con cada prueba, responda o no.';
    const best = Math.min(...l); return l[2] <= best ? 'Partir por la mitad necesitó cuatro pruebas. Ahora mueve la falla: van a seguir siendo cuatro.' : `Esta vez ganó otra, porque la falla estaba cerca de una punta. Con una buena pista, empezar por ahí conviene. Sin pistas, la mitad nunca falla: cuatro.`;
  },
  draw(g, s, v) {
    const small = g.w < 560, x0 = 4, W = 92 / N, n = s.t / DT;
    WAYS.forEach(([w, name], r) => {
      const p = probes(w, v.f), k = Math.min(p.length, Math.floor(n)), [a, b] = range(p, k), y = 13 + r * 32, end = k === p.length, cur = end ? null : p[k], u = n - Math.floor(n);
      g.text(x0, y - 7, name, { al: 'left', b: true, size: 14 }); g.text(96, y - 7, end ? `encontrado en ${k}` : `prueba ${k + 1}`, { al: 'right', size: 13, mono: true, c: end ? 'ok' : 'ink-2' });
      for (let i = 1; i <= N; i++) { const live = i >= a && i <= b, X = x0 + (i - 1) * W; g.rect(X + .3, y, W - .6, 9, { c: end && live ? 'bad' : live ? 'p1' : 'soft', line: live ? undefined : 'line', r: 4, a: live && !end ? .75 : 1 }); if (!small || i % 2) g.text(X + W / 2, y + 12.5, String(i), { size: 11, c: live ? 'ink' : 'ink-2' }); }
      if (cur) { const to = x0 + cur.i * W, x = w === 'down' && !small ? to : x0 + (to - x0) * clamp(u * 1.6); g.line(x0, y + 4.5, x, y + 4.5, 'p2', 3); g.dot(x, y + 4.5, 6, { c: 'p2', line: 'bg', lw: 2 }); }
    });
  },
});

type P3 = [number, number, number];
export type Falla = 'no' | 'ida' | 'vuelta';
/** Qué se ve en PC1 y en el servidor según dónde se pierde el paquete. */
export const seen = (f: Falla) => ({ srv: f !== 'ida', pc: f === 'no' });
export const VUELTA = viz({
  alt: 'Una solicitud de ping viaja por el router de arriba y la respuesta vuelve por el de abajo. Un corte en cualquiera de los dos caminos se ve igual desde la PC.', h: 490, hm: 420, cam: [-3, 27, 21], look: [.4, 0, 0],
  ctl: [{ k: 'pick', id: 'f', label: 'Dónde se pierde', opts: [['no', 'En ningún lado'], ['ida', 'En el camino de ida, en RA'], ['vuelta', 'En el camino de vuelta, en RB']], v: 'vuelta' }],
  steps: [
    { t: 'Sale la solicitud', x: 'PC1 envía el ping. R1 elige su mejor ruta hacia el servidor, que pasa por RA.', d: 2 },
    { t: 'De RA al servidor', x: 'RA mira solo el destino. Si no tiene una ruta, o si un filtro lo impide, el paquete termina aquí.', d: 2.2 },
    { t: 'El servidor contesta', x: 'Para el servidor es un paquete nuevo, con PC1 como destino. R2 elige su propia mejor ruta, y no tiene por qué ser la misma. Aquí pasa por RB.', d: 2.2 },
    { t: 'De RB a PC1', x: 'RB también necesita saber dónde está la red de PC1. Si nadie se lo dijo, descarta la respuesta.', d: 2.2 },
    { t: 'Lo que sabe cada uno', x: 'PC1 solo distingue si volvió una respuesta. Para saber cuál de los dos caminos falló hay que mirar en el servidor.', d: 1 },
  ],
  out(_s, v, e) {
    const r = seen(v.f), i = e.step, done = (k: number) => i > k || i === k && e.k >= 1;
    return [['En el servidor', !done(1) ? 'todavía nada' : r.srv ? 'llegó la solicitud' : 'no llegó nada'], ['En PC1', i < 4 && !(v.f === 'no' && done(3)) ? 'esperando' : r.pc ? 'respuesta recibida' : 'tiempo agotado'], ['Dónde buscar', i < 4 ? 'todavía no se sabe' : v.f === 'no' ? 'todo funciona' : v.f === 'ida' ? 'en la ida' : 'en la vuelta']];
  },
  scene(k) {
    const A: Record<string, P3> = { pc: [-7, 0, 0], r1: [-3.6, 0, 0], ra: [.4, 0, -3], rb: [.4, 0, 3], r2: [4.4, 0, 0], s: [7.6, 0, 0] };
    const pc = k.dev('pc', A['pc'], 'PC1'), r1 = k.dev('router', A['r1'], 'R1'), ra = k.dev('router', A['ra'], 'RA'), rb = k.dev('router', A['rb'], 'RB'), r2 = k.dev('router', A['r2'], 'R2'), sv = k.dev('server', A['s'], 'Servidor'); void r1; void r2;
    const L = (...n: string[]) => k.path(n.map(x => [A[x][0], .1, A[x][2]] as P3), 'body-2', { r: .055 });
    const g1 = L('pc', 'r1', 'ra'), g2 = L('ra', 'r2', 's'), b1 = L('s', 'r2', 'rb'), b2 = L('rb', 'r1', 'pc'), q = k.pkt('acc', .55), X = ['ra', 'rb'].map(n => k.ring(.75, .09, 'bad', [A[n][0], .25, A[n][2]], { flat: true }));
    return (_s, v, e) => {
      const i = e.step, u = e.k, f = v.f as Falla, lost = f === 'ida' ? i > 0 : f === 'vuelta' ? i > 2 : false;
      g1.tint(i >= 0 ? 'acc' : 'body-2'); g2.tint(f !== 'ida' && i > 0 ? 'acc' : 'body-2'); b1.tint(f !== 'ida' && i > 1 ? 'p3' : 'body-2'); b2.tint(f === 'no' && i > 2 ? 'p3' : 'body-2');
      X[0].visible = f === 'ida' && i > 0; X[1].visible = f === 'vuelta' && i > 2; ra.tint(f === 'ida' && i > 0 ? 'bad' : undefined); rb.tint(f === 'vuelta' && i > 2 ? 'bad' : undefined);
      sv.tint(i > 0 && (i > 1 || u >= 1) && f !== 'ida' ? 'ok' : undefined); pc.tint(i === 4 ? (f === 'no' ? 'ok' : 'bad') : undefined);
      q.visible = i < 4 && !lost && !(f === 'ida' && i > 0); if (!q.visible) return;
      k.tint(q, i < 2 ? 'acc' : 'p3', 1, .35); k.go(q, [g1, g2, b1, b2][i], u, .35);
    };
  },
});
