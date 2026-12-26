import { Tone, clamp, nf, viz } from './viz';

const COLS = 8, ROWS = 5, N = COLS * ROWS;
/** Quien pregunta y dos equipos cuyas direcciones pueden terminar igual. */
const ASKER = 0, T1 = 21, T2 = 34;
export interface Timbre { t: number; u: number; tgt: number; asked: number; woke: number[]; total: number; useless: number; next: number }
export const timbreInit = (): Timbre => ({ t: 0, u: 9, tgt: T1, asked: 0, woke: [], total: 0, useless: 0, next: .6 });
/** A quiénes despierta una pregunta por `tgt`. */
export const wakes = (mode: string, tgt: number, twin: boolean): number[] =>
  mode === 'arp' ? Array.from({ length: N }, (_, i) => i).filter(i => i !== ASKER) : twin && (tgt === T1 || tgt === T2) ? [T1, T2] : [tgt];
const ask = (s: Timbre, tgt: number) => { s.tgt = tgt; s.u = 0; s.woke = []; };
export function timbreStep(s: Timbre, dt: number, v: { mode: string; twin: boolean; auto: boolean }) {
  s.t += dt; const was = s.u; s.u += dt;
  if (was < 1 && s.u >= 1) { s.woke = wakes(v.mode, s.tgt, v.twin); s.asked++; s.total += s.woke.length; s.useless += s.woke.length - 1; }
  if (v.auto) { s.next -= dt; if (s.next <= 0) { s.next = 2.8; ask(s, s.asked % 3 === 0 ? T1 : 1 + Math.floor(Math.random() * (N - 1))); } }
}
export const TIMBRE = viz<Timbre>({
  alt: 'Cuarenta equipos en la misma red. Una pregunta llega a todos los puertos, y según el método despierta a todos o solo al que corresponde.', h: 470, hm: 390, cam: [-24, 46, 18], look: [0, 0, .3],
  ctl: [
    { k: 'pick', id: 'mode', label: 'Cómo se pregunta', opts: [['arp', 'IPv4: ARP, por difusión'], ['ns', 'IPv6: nodo solicitado']], v: 'arp', reset: true }, { k: 'flag', id: 'twin', label: 'Dos equipos terminan igual', v: false, reset: true, if: v => v.mode === 'ns' },
    { k: 'flag', id: 'auto', label: 'Preguntar sin parar', v: false }, { k: 'do', id: 'one', label: 'Preguntar una vez', run: s => ask(s, T1) },
  ],
  init: timbreInit, tick(s, dt, v) { timbreStep(s, dt, v); },
  out: s => [['Preguntas', nf(s.asked)], ['Equipos interrumpidos', nf(s.total)], ['Interrupciones inútiles', nf(s.useless)]],
  say(s, v) {
    if (s.u > 8) return s.asked ? 'La respuesta ya llegó. Pregunta otra vez o cambia de método.' : 'El equipo de la esquina necesita la MAC de un vecino. Pregunta una vez.';
    if (s.u < 1) return 'La trama viaja por todos los puertos. En eso los dos métodos se parecen.';
    return v.mode === 'arp' ? 'Es una difusión: las 39 tarjetas la aceptan y los 39 sistemas la leen. A uno solo le servía.' : s.woke.length > 1 ? 'Dos direcciones terminan con los mismos 24 bits y comparten el grupo. El segundo equipo lee la pregunta y la descarta.' : 'Cada tarjeta miró la MAC de destino y descartó la trama por sí misma. Solo se despertó el equipo buscado.';
  },
  scene(k) {
    k.box([COLS * 1.45 + 1, .05, ROWS * 1.6 + .8], 'line', [0, -.04, 0], { r: .01 });
    const g = k.grid(N, [.95, .5, .8]), at = (i: number): [number, number] => [((i % COLS) - (COLS - 1) / 2) * 1.45, (Math.floor(i / COLS) - (ROWS - 1) / 2) * 1.6], a0 = at(ASKER), D = Array.from({ length: N }, (_, i) => Math.hypot(at(i)[0] - a0[0], at(i)[1] - a0[1])), max = Math.max(...D);
    k.tag('Pregunta', [a0[0], .5, a0[1]], .45, 'acc'); const t = k.tag('', [0, 0, 0], .9, 'ok');
    return s => {
      for (let i = 0; i < N; i++) {
        const [x, z] = at(i), wave = s.u < 1 ? clamp(1 - Math.abs(s.u * (max + 1) - D[i]) / 1.4) : 0, up = s.u >= 1 && s.u < 8 && s.woke.includes(i) ? clamp((s.u - 1) * 5) * clamp((8 - s.u) * 2) : 0, me = i === s.tgt;
        const tone: Tone = i === ASKER ? 'acc' : up > 0 ? (me ? 'ok' : 'p2') : wave > .15 ? 'p1' : 'body'; g.set(i, [x, .25 + up * .45, z], [1, 1 + up * .7, 1], tone);
      }
      g.done(); const [x, z] = at(s.tgt); t.at.position.set(x, .6, z); t.set(s.u >= 1 && s.u < 8 ? 'Contesta' : '', 'ok'); t.show(s.u >= 1 && s.u < 8);
    };
  },
});

const XY: [number, number][] = [[10, 22], [29, 14], [48, 24], [68, 13], [90, 26], [14, 52], [34, 48], [55, 50], [77, 46], [92, 62], [26, 82], [50, 82], [73, 84]];
const E: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 4], [1, 6], [6, 7], [7, 8], [3, 8], [4, 9], [9, 12], [11, 12], [7, 11], [5, 10], [10, 11]];
const SRV = [0, 4, 11], TONE: Tone[] = ['p1', 'p2', 'p3'];
/** Para cada router: servidor más cercano, saltos y próximo router. */
export function nearest(on: boolean[]): { srv: number; hops: number; next: number }[] {
  const r = XY.map(() => ({ srv: -1, hops: Infinity, next: -1 })), q: number[] = [];
  SRV.forEach((n, i) => { if (on[i]) { r[n] = { srv: i, hops: 0, next: n }; q.push(n); } });
  while (q.length) { const n = q.shift()!; for (const [a, b] of E) { const m = a === n ? b : b === n ? a : -1; if (m >= 0 && r[m].srv < 0) { r[m] = { srv: r[n].srv, hops: r[n].hops + 1, next: n }; q.push(m); } } }
  return r;
}
interface Any { t: number; next: number; turn: number; p: { from: number; to: number; u: number; s: number }[]; got: number[]; lost: number }
export const anyInit = (): Any => ({ t: 0, next: 0, turn: 0, p: [], got: [0, 0, 0], lost: 0 });
const isOn = (v: { a: boolean; b: boolean; c: boolean }) => [v.a, v.b, v.c];
const CL = XY.map((_, i) => i).filter(i => !SRV.includes(i));
export function anyStep(s: Any, dt: number, on: boolean[]) {
  const r = nearest(on); s.t += dt; s.next -= dt;
  if (s.next <= 0) { s.next = .28; const n = CL[(s.turn++ * 7) % CL.length]; if (r[n].srv < 0) s.lost++; else s.p.push({ from: n, to: r[n].next, u: 0, s: r[n].srv }); }
  for (const p of s.p) { p.u += dt * 1.1; if (p.u < 1) continue; const n = p.to, x = r[n]; if (x.srv < 0) { s.lost++; p.to = -1; } else if (x.hops === 0) { s.got[x.srv]++; p.to = -1; } else { p.from = n; p.to = x.next; p.s = x.srv; p.u = 0; } }
  s.p = s.p.filter(p => p.to >= 0);
}
export const LUGARES = viz<Any>({
  alt: 'Trece routers y tres servidores con la misma dirección. Cada paquete va al servidor más cercano según las rutas.', h: 460, hm: 420,
  ctl: [{ k: 'flag', id: 'a', label: 'Servidor de Londres', v: true }, { k: 'flag', id: 'b', label: 'Servidor de Tokio', v: true }, { k: 'flag', id: 'c', label: 'Servidor de Lagos', v: true }],
  init: anyInit, tick(s, dt, v) { anyStep(s, dt, isOn(v)); },
  out(s, v) { const r = nearest(isOn(v)), c = CL.map(i => r[i]), ok = c.filter(x => x.srv >= 0); return [['Routers que usan Londres', String(c.filter(x => x.srv === 0).length)], ['Tokio', String(c.filter(x => x.srv === 1).length)], ['Lagos', String(c.filter(x => x.srv === 2).length)], ['Saltos en promedio', ok.length ? nf(ok.reduce((a, x) => a + x.hops, 0) / ok.length, 1) : '—'], ['Sin respuesta', nf(s.lost)]]; },
  say(_s, v) { const n = isOn(v).filter(Boolean).length; return n === 3 ? 'Todos los paquetes llevan el mismo destino, 2001:db8:53::53. El color dice qué servidor contesta.' : n ? 'Los routers dejaron de recibir el anuncio de los apagados y eligen entre los que quedan. Ningún cliente cambió su configuración.' : 'Nadie anuncia la dirección. No hay ruta, y los paquetes ni siquiera salen.'; },
  draw(g, s, v) {
    const on = isOn(v), r = nearest(on), small = g.w < 560;
    for (const [a, b] of E) { const n = r[a].next === b ? a : r[b].next === a ? b : -1; g.line(...XY[a], ...XY[b], n < 0 || r[n].srv < 0 ? 'line' : TONE[r[n].srv], n < 0 ? 2 : 3, n < 0 ? [4, 6] : [], n < 0 ? 1 : .6); }
    XY.forEach(([x, y], i) => { const k = SRV.indexOf(i); if (k < 0) g.dot(x, y, small ? 8 : 10, { c: r[i].srv < 0 ? 'line' : TONE[r[i].srv], line: 'bg', lw: 3 }); });
    for (const p of s.p) { const a = XY[p.from], b = XY[p.to]; g.dot(a[0] + (b[0] - a[0]) * p.u, a[1] + (b[1] - a[1]) * p.u, small ? 4 : 5, { c: 'ink', line: 'bg', lw: 1.5 }); }
    SRV.forEach((n, k) => g.dev('server', ...XY[n], ['Londres', 'Tokio', 'Lagos'][k], { c: on[k] ? TONE[k] : 'ink-2', size: small ? 38 : 46, on: on[k], a: on[k] ? 1 : .55 }));
    g.tag(XY[5][0], XY[5][1] - 8, 'X', 'ink', 13);
  },
});
