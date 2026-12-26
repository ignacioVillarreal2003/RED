import { Tone, clamp, nf, viz } from './viz';

type P3 = [number, number, number];
const H: [name: string, kind: 'pc' | 'laptop' | 'server' | 'router'][] = [['PC1 ::21', 'pc'], ['PC2 ::22', 'pc'], ['Portátil ::23', 'laptop'], ['Impresora ::30', 'server'], ['R1 fe80::1', 'router']];
const pos = (i: number): P3 => ([[-5, 0, 0], [-2.6, 0, -3.4], [-2.6, 0, 3.4], [2.2, 0, -3.4], [4.2, 0, 0]] as P3[])[i];
const FAR: P3 = [8, 0, 0], dest = (v: { to: string }) => (v.to === 'fuera' ? 4 : +v.to);
export const ESPERA = viz({
  alt: 'Cinco equipos alrededor de un switch y un servidor detrás del router. Un paquete espera en PC1 mientras se averigua la MAC del vecino.', h: 500, hm: 420, cam: [-8, 44, 18], look: [1.2, 0, .2],
  ctl: [{ k: 'pick', id: 'to', label: 'PC1 tiene un paquete para', opts: [['1', 'PC2'], ['2', 'La portátil'], ['3', 'La impresora'], ['fuera', 'Un servidor de otra red']], v: '1' }],
  steps: [
    { t: 'El paquete espera', x: 'PC1 conoce la dirección IPv6 de destino y no tiene la MAC en su caché. Retiene el paquete. Si el destino está en otra red, la MAC que le falta es la de R1.', d: 1.6 },
    { t: 'Pregunta a un grupo', x: 'La solicitud va al grupo de nodo solicitado. El switch la copia por todos los puertos, como si fuera una difusión.', d: 2.6 },
    { t: 'Las tarjetas deciden', x: 'Cada tarjeta mira la MAC de la trama. Las que no están en el grupo la descartan solas, sin avisar al sistema. Solo se despierta el equipo buscado, y anota la MAC de PC1.', d: 1.8 },
    { t: 'La respuesta', x: 'El anuncio de vecino vuelve directamente a PC1, por un solo cable.', d: 2.2 },
    { t: 'El paquete sale', x: 'PC1 anota la MAC y envía lo que esperaba. Si iba a otra red, R1 lo recibe y lo reenvía. La pregunta nunca cruzó el router; el paquete sí.', d: 2.8 },
    { t: 'Los siguientes no esperan', x: 'La MAC está en la caché. Los paquetes salen uno tras otro, sin preguntar.', d: 4 },
  ],
  out(_s, v, e) { return [['Caché de PC1', e.step > 3 ? `${v.to === 'fuera' ? 'fe80::1' : '::' + ['', '22', '23', '30'][+v.to]} anotada` : e.step ? 'incompleta' : 'vacía'], ['Sistemas interrumpidos', e.step > 1 ? '1 de 4' : '0 de 4'], ['Paquete original', e.step < 4 ? 'en espera' : 'enviado']]; },
  scene(k) {
    k.dev('switch', [0, 0, 0], 'Switch'); const D = H.map(([n, t], i) => k.dev(t, pos(i), n, { s: i === 3 ? .75 : 1.1 })), far = k.dev('server', FAR, 'Servidor', { s: .95 });
    const L = H.map((_, i) => { const p = pos(i); return k.path([[p[0], .1, p[2]], [0, .1, 0]], 'body-2', { r: .05 }); }), F = k.path([pos(4), FAR].map(p => [p[0], .1, p[2]] as P3), 'body-2', { r: .05 });
    const q = H.map(() => k.pkt('p2', .46)), w = k.box([.62, .42, .42], 'acc', [0, 0, 0], { glow: .25 }), X = H.map((_, i) => { const p = pos(i); return k.ring(.42, .05, 'ink-2', [p[0] * .72, .3, p[2] * .72], { flat: true }); });
    return (_s, v, e) => {
      const d = dest(v), out = v.to === 'fuera', i = e.step, u = e.k; q.forEach(m => { m.visible = false; });
      D.forEach((x, j) => x.tint(j === 0 ? 'acc' : i > 1 && j === d ? 'ok' : undefined)); far.tint(out && i > 3 ? 'p3' : undefined);
      X.forEach((r, j) => { r.visible = i === 2 && j > 0 && j !== d; });
      L.forEach((l, j) => l.tint(i === 1 ? 'p2' : i > 2 && (j === 0 || j === d) ? 'ok' : 'body-2')); F.tint(out && i > 3 ? 'ok' : 'body-2');
      const go = (m: (typeof q)[0], a: number, b: number, x: number, t: Tone) => { k.tint(m, t, 1, .35); if (x < .5) k.go(m, L[a], x * 2, .3); else k.go(m, L[b], 2 - x * 2, .3); };
      if (i === 1) { if (u < .5) go(q[0], 0, 0, u, 'p2'); else if (u < 1) for (let j = 1; j < 5; j++) go(q[j], 0, j, u, 'p2'); }
      if (i === 3 && u < 1) go(q[0], d, 0, u, 'ok');
      const p0 = pos(0); w.visible = i < 4 || u < 1 && i === 4; if (i < 4) w.position.set(p0[0], 2.15 + Math.sin(e.t * 2.4) * .07, p0[2]);
      else if (i === 4) { const s = out ? clamp(u / .66) : u, y = out ? clamp((u - .66) / .34) : 0; if (y > 0) k.go(w, F, y, .3); else if (s < .5) k.go(w, L[0], s * 2, .3); else k.go(w, L[d], 2 - s * 2, .3); }
      if (i === 5) for (let j = 0; j < 4; j++) { const x = (e.u * .4 + j / 4) % 1; if (!out) go(q[j], 0, d, x, 'acc'); else if (x < .66) go(q[j], 0, d, x / .66, 'acc'); else { k.tint(q[j], 'acc', 1, .35); k.go(q[j], F, (x - .66) / .34, .3); } }
    };
  },
});

/** Segundos simulados por cada segundo real. */
export const FAST = 5;
type GSt = 'INCOMPLETE' | 'REACHABLE' | 'DELAY' | 'PROBE';
export interface Relevo { t: number; gw: 0 | 1; st: GSt; at: number; dead: number; next: number; sent: number; lost: number; cut: number; last: number; p: { u: number; gw: 0 | 1; ok: boolean }[]; h: { t: number; ok: boolean }[] }
export const relevoInit = (): Relevo => ({ t: 0, gw: 0, st: 'REACHABLE', at: 0, dead: -1, next: 0, sent: 0, lost: 0, cut: 0, last: 0, p: [], h: [] });
/** `dt` en segundos simulados. `on`: qué routers están encendidos. `nud`: si el equipo comprueba que su router siga ahí. */
export function relevoStep(s: Relevo, dt: number, on: [boolean, boolean], nud: boolean) {
  s.t += dt; const up = on[s.gw], to = (st: GSt) => { s.st = st; s.at = s.t; }, el = s.t - s.at;
  if (up) s.dead = -1; else if (s.dead < 0) s.dead = s.t;
  // Sin comprobación, el router se abandona cuando vence la vigencia de su último anuncio.
  if (!nud) { if (s.st !== 'REACHABLE') to('REACHABLE'); if (!up && s.t - s.dead > 1800 && on[1 - s.gw]) { s.gw = (1 - s.gw) as 0 | 1; s.dead = -1; } }
  else if (s.st === 'REACHABLE' && el >= 30) to('DELAY');
  else if (s.st === 'DELAY' && el >= 5) to('PROBE');
  else if (s.st === 'PROBE' && up && el >= .2) to('REACHABLE');
  else if ((s.st === 'PROBE' || s.st === 'INCOMPLETE') && !up && el >= 3) { s.gw = (1 - s.gw) as 0 | 1; to('INCOMPLETE'); }
  else if (s.st === 'INCOMPLETE' && up && el >= .2) to('REACHABLE');
  s.next -= dt;
  if (s.next <= 0) {
    s.next += 1; const ok = on[s.gw] && s.st !== 'INCOMPLETE'; s.sent++; if (!ok) { s.lost++; s.cut++; } else { if (s.cut) s.last = s.cut; s.cut = 0; }
    s.h.push({ t: s.t, ok }); if (s.st !== 'INCOMPLETE') s.p.push({ u: 0, gw: s.gw, ok });
  }
  s.h = s.h.filter(x => s.t - x.t < 90); for (const p of s.p) p.u += dt / FAST * .9; s.p = s.p.filter(p => p.u < (p.ok ? 1 : .62));
}
const NAME: Record<GSt, string> = { INCOMPLETE: 'buscando su MAC', REACHABLE: 'accesible', DELAY: 'en demora', PROBE: 'en prueba' };
const flags = (v: { a: boolean; b: boolean }): [boolean, boolean] => [v.a, v.b];
export const RELEVO = viz<Relevo>({
  alt: 'Un equipo con dos routers. Al apagar el que usa, los paquetes se pierden hasta que el equipo lo descubre y cambia al otro.', h: 460, hm: 430,
  ctl: [{ k: 'flag', id: 'a', label: 'R1 encendido', v: true }, { k: 'flag', id: 'b', label: 'R2 encendido', v: true }, { k: 'flag', id: 'nud', label: 'PC1 comprueba que su router siga ahí', v: true, reset: true }],
  init: relevoInit, tick(s, dt, v) { relevoStep(s, dt * FAST, flags(v), v.nud); },
  out: s => [['Sale por', s.gw ? 'R2' : 'R1'], ['Estado del vecino', NAME[s.st]], ['Paquetes perdidos', `${nf(s.lost)} de ${nf(s.sent)}`], [s.cut ? 'Corte en curso' : 'Último corte', `${nf(s.cut || s.last)} s`]],
  say(s, v) {
    const up = flags(v)[s.gw], n = s.gw ? 'R2' : 'R1';
    if (!v.a && !v.b) return v.nud ? 'No hay ningún router. PC1 pregunta por uno y por otro, sin respuesta. Con sus vecinos todavía puede hablar.' : 'No hay ningún router, y PC1 no lo sabe.';
    if (!up && !v.nud) return `PC1 sigue enviando a ${n}, que está apagado. Lo hará hasta que venza su anuncio: 30 minutos.`;
    if (!up) return s.st === 'REACHABLE' ? `${n} se apagó y PC1 todavía no lo sabe. La última confirmación tiene menos de 30 segundos y la da por buena.` : s.st === 'DELAY' ? `Hace 30 segundos que no hay noticias de ${n}. PC1 espera cinco más por si llega alguna señal.` : `PC1 pregunta directamente a ${n}. Tres veces, una por segundo.`;
    return s.st === 'INCOMPLETE' ? `PC1 abandonó al router que no contestaba y pregunta por la MAC de ${n}.` : s.st === 'REACHABLE' ? (s.last && s.t - s.at < 20 ? `${n} contestó y el tráfico volvió. El corte duró ${nf(s.last)} segundos.` : `Todo sale por ${n}. Apágalo y cuenta cuánto tarda PC1 en cambiar.`) : `La entrada de ${n} venció y PC1 la está comprobando. El tráfico no se detiene.`;
  },
  draw(g, s, v) {
    const on = flags(v), m = g.w < 560, PC: [number, number] = [m ? 11 : 9, 34], S: [number, number] = [m ? 36 : 33, 34], R: [number, number][] = [[m ? 63 : 60, 14], [m ? 63 : 60, 54]], N: [number, number] = [m ? 89 : 90, 34];
    g.line(...PC, ...S, 'line', 3); R.forEach((r, i) => { g.line(...S, ...r, s.gw === i ? (on[i] ? 'ok' : 'bad') : 'line', s.gw === i ? 4 : 3, [], s.gw === i ? .7 : 1); g.line(...r, ...N, 'line', 3, on[i] ? [] : [4, 6]); });
    for (const p of s.p) { const w = [PC, S, R[p.gw], N], k = Math.min(2, Math.floor(p.u * 3)), f = p.u * 3 - k; g.dot(w[k][0] + (w[k + 1][0] - w[k][0]) * f, w[k][1] + (w[k + 1][1] - w[k][1]) * f, 6, { c: p.ok ? 'acc' : 'bad', line: 'bg', lw: 1.5 }); }
    const z = m ? 40 : 46; g.dev('pc', ...PC, 'PC1', { size: z, on: true }); g.dev('switch', ...S, '', { size: z }); g.dev('cloud', ...N, 'Internet', { size: z });
    R.forEach((r, i) => g.dev('router', ...r, i ? 'R2' : 'R1', { size: z, on: s.gw === i, c: !on[i] ? 'bad' : s.gw === i ? 'ok' : undefined, a: on[i] ? 1 : .6 }));
    g.text(4, 76, 'Últimos 90 segundos, un paquete por segundo', { al: 'left', size: 13, c: 'ink-2' }); g.rect(4, 80, 92, 11, { c: 'bg', line: 'line', r: 6 });
    for (const x of s.h) { const px = 95.4 - ((s.t - x.t) / 90) * 90.8; g.rect(px - .4, x.ok ? 83 : 81.5, .75, x.ok ? 5 : 8, { c: x.ok ? 'ok' : 'bad', r: 1 }); }
    g.text(4, 95.5, 'hace 90 s', { al: 'left', size: 12, c: 'ink-2' }); g.text(96, 95.5, 'ahora', { al: 'right', size: 12, c: 'ink-2' });
  },
});
