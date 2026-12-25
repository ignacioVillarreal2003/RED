import { Tone, clamp, nf, rnd, viz } from './viz';

type P3 = [number, number, number];
/** Falla → cuántos tramos avanza cada prueba antes de detenerse. Los tramos: 1 cable, 2 router, 3 proveedor, 4 Internet. */
export const FALLAS = ['cable', 'router', 'isp', 'dns', 'web'] as const;
export type Falla = (typeof FALLAS)[number];
export const PRUEBAS = { eq: ['ping 127.0.0.1', 0], luz: ['Luz del puerto', 1], gw: ['ping 192.168.1.1', 2], ip: ['ping 8.8.8.8', 4], dns: ['nslookup www.ejemplo.com', 5], web: ['Abrir la página', 6] } as const;
export type Prueba = keyof typeof PRUEBAS;
/** Resultado de una prueba: hasta dónde llega y si contesta. */
export function probar(f: Falla, p: Prueba): { ok: boolean; stop: number } {
  const need = PRUEBAS[p][1], block = { cable: 1, router: 2, isp: 3, dns: 9, web: 9 }[f]; if (need >= block) return { ok: false, stop: block };
  if ((p === 'dns' || p === 'web') && f === 'dns') return { ok: false, stop: 5 }; if (p === 'web' && f === 'web') return { ok: false, stop: 6 }; return { ok: true, stop: need };
}
interface Caso { f: Falla; log: [Prueba, boolean][]; run: { p: Prueba; u: number } | null; guess: string; won: number }
const nueva = (old?: Falla): Falla => { const l = FALLAS.filter(x => x !== old); return l[Math.floor(Math.random() * l.length)]; };
const INFO: Record<Falla, string> = { cable: 'No responde ni el router, pero el equipo sí se contesta a sí mismo. Lo único que hay entre los dos es el cable.', router: 'El cable está bien y tiene luz, pero la puerta de enlace no contesta.', isp: 'El router contesta y nada de afuera lo hace. El corte está del lado del proveedor.', dns: 'Las direcciones IP contestan y los nombres no. La conexión funciona: falla la traducción.', web: 'Todo contesta y el nombre se traduce bien. El que no atiende es el sitio.' };
const do_ = (p: Prueba, label: string) => ({ k: 'do' as const, id: p, label, run: (s: Caso) => { if (!s.run) s.run = { p, u: 0 }; } });
export const DETECTIVE = viz<Caso>({
  alt: 'El camino desde una computadora hasta un sitio web. En algún lugar hay una falla escondida.', h: 500, hm: 320, cam: [6, 32, 17.5], look: [-.1, .2, 0],
  ctl: [do_('eq', 'Ping a mí mismo'), do_('luz', 'Mirar la luz del puerto'), do_('gw', 'Ping al router'), do_('ip', 'Ping a una IP pública'), do_('dns', 'Consultar el nombre'), do_('web', 'Abrir la página'), { k: 'do', id: 'new', label: 'Nueva falla', run: s => { s.f = nueva(s.f); s.log = []; s.run = null; s.guess = ''; } }],
  parts: [{ id: 'cable', name: 'Cable', info: '' }, { id: 'router', name: 'Router', info: '' }, { id: 'isp', name: 'Proveedor', info: '' }, { id: 'dns', name: 'Servidor DNS', info: '' }, { id: 'web', name: 'Sitio web', info: '' }],
  init: () => ({ f: nueva(), log: [], run: null, guess: '', won: 0 }), pick(id, s) { if (s.guess !== s.f && id === s.f) s.won++; s.guess = id; },
  tick(s, dt) { if (!s.run) return; s.run.u += dt * .55; if (s.run.u >= 1) { const p = s.run.p; s.log = [...s.log.filter(l => l[0] !== p), [p, probar(s.f, p).ok]]; s.run = null; } },
  out: s => [...s.log.map(([p, ok]) => [PRUEBAS[p][0], ok ? 'Responde' : 'Sin respuesta'] as [string, string]), ['Casos resueltos', String(s.won)]],
  say(s) { if (s.guess) return s.guess === s.f ? `Correcto. ${INFO[s.f]}` : `No es ahí. ${s.log.length < 2 ? 'Todavía hay pocas pruebas para acusar a alguien.' : 'Mira qué respondió y qué no: la falla está entre lo último que contesta y lo primero que calla.'}`; if (s.run) return `Probando: ${PRUEBAS[s.run.p][0]}.`; return s.log.length ? 'Cada respuesta descarta todo lo que hay antes. Cuando estés seguro, elige la pieza culpable en la escena o en la lista.' : 'La página no abre. Haz pruebas y después elige la pieza que falla. ¿Con cuál conviene empezar?'; },
  scene(k) {
    const P: P3[] = [[-7.2, 0, 0], [-4.9, 0, 0], [-2.6, 0, 0], [.6, 0, 0], [3.6, 0, 0], [5.6, 0, -2.8], [6.6, 0, 2.2]]; const pc = k.dev('pc', P[0], 'Tu equipo', { s: 1.1 }), cable = k.path([[-6.7, .12, 0], [-5.6, .12, .35], [-4.2, .12, -.3], [-3.2, .12, 0]], 'ink-2', { r: .11, bend: true, part: 'cable' }), D = { router: k.dev('router', P[2], 'Router', { part: 'router' }), isp: k.dev('house', P[3], 'Proveedor', { part: 'isp', s: 1.1 }), net: k.dev('cloud', P[4], 'Internet', { s: 1.1 }), dns: k.dev('server', P[5], 'DNS', { part: 'dns' }), web: k.dev('server', P[6], 'Sitio web', { part: 'web' }) }; k.tag('Cable', [-4.9, .6, 0], 0);
    k.path([[-2, .12, 0], [3.4, .12, 0]], 'body-2', { r: .05 }); k.path([[3.6, .12, 0], P[5]], 'body-2', { r: .05 }); k.path([[3.6, .12, 0], P[6]], 'body-2', { r: .05 }); const m = k.pkt('p2', .46), tg = k.tag('', m, .55);
    const route = (stop: number) => { const l = [P[0], P[1], P[2], P[3], P[4]]; const pts = stop <= 4 ? l.slice(0, stop + 1) : [...l, P[stop]]; return pts; };
    return (s, _v, e) => {
      const R = s.run ? probar(s.f, s.run.p) : null; m.visible = false; tg.set('');
      if (R && s.run) { const pts = route(R.stop), u = s.run.u, w = R.ok ? (u < .5 ? u * 2 : 2 - u * 2) : Math.min(1, u * 1.6), q = w * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(q)), f = q - i; m.visible = true; if (i < 0) m.position.set(P[0][0], 1.1 + Math.sin(u * 6.28) * .2, .6); else m.position.set(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, .55, pts[i][2] + (pts[i + 1][2] - pts[i][2]) * f); const lost = !R.ok && u > .62; k.tint(m, lost ? 'bad' : R.ok && u > .5 ? 'ok' : 'p2', 1, .4); if (lost) tg.set('sin respuesta', 'bad'); }
      const mark = (id: string): Tone | undefined => (s.guess === id ? (s.guess === s.f ? 'ok' : 'bad') : undefined); D.router.tint(mark('router')); D.isp.tint(mark('isp')); D.dns.tint(mark('dns')); D.web.tint(mark('web')); cable.tint(mark('cable') ?? 'ink-2'); pc.tint('acc'); void e;
    };
  },
});

export interface Pulso { h: { a: number; b: number }[]; acc: number; kind: string; q: number; reveal: boolean; n: number }
export const CASOS = { sana: 'Red sana', wifi: 'Wi-Fi débil', subida: 'Subida saturada', lejos: 'Servidor lejano', cable: 'Enlace del proveedor defectuoso' } as const;
/** Un ping al router (`a`) y otro a Internet (`b`). -1 es una pérdida. */
export function pulso(kind: string, s: { q: number }): { a: number; b: number } {
  let a = rnd(.8, 1.8), b = rnd(11, 15), la = 0, lb = 0; if (kind === 'wifi') { a += Math.random() < .3 ? rnd(15, 130) : rnd(1, 9); la = .07; } if (kind === 'subida') { s.q = clamp(s.q + rnd(-22, 30), 90, 260); b += s.q; lb = .02; } if (kind === 'lejos') b += rnd(188, 194); if (kind === 'cable') { b += rnd(0, 7); lb = .16; }
  const x = Math.random() < la; return { a: x ? -1 : a, b: x || Math.random() < lb ? -1 : a + b };
}
const stat = (l: number[]) => { const o = l.filter(x => x >= 0); if (!o.length) return null; const j = o.slice(1).reduce((s, x, i) => s + Math.abs(x - o[i]), 0) / Math.max(1, o.length - 1); return { min: Math.min(...o), avg: o.reduce((a, b) => a + b, 0) / o.length, j, loss: (100 * (l.length - o.length)) / l.length }; };
export const PULSO = viz<Pulso>({
  alt: 'Dos gráficas de tiempos de ping, una hacia el router y otra hacia Internet, con pérdidas marcadas.', h: 470, hm: 450,
  ctl: [{ k: 'pick', id: 'kind', label: 'Qué pasa en la red', opts: Object.entries(CASOS), v: 'sana' }, { k: 'do', id: 'sorteo', label: 'Caso misterioso', run: s => { const l = Object.keys(CASOS).filter(x => x !== s.kind); s.kind = l[Math.floor(Math.random() * l.length)]; s.reveal = true; s.h = []; s.q = 120; } }, { k: 'do', id: 'ver', label: 'Mostrar la respuesta', run: (s, v) => { v.kind = s.kind; s.reveal = false; } }],
  init: () => ({ h: [], acc: 0, kind: 'sana', q: 120, reveal: false, n: 0 }), tick(s, dt, v) { if (!s.reveal && s.kind !== v.kind) { s.kind = v.kind; s.h = []; s.q = 120; } s.acc += dt * 8; while (s.acc >= 1) { s.acc--; s.h.push(pulso(s.kind, s)); if (s.h.length > 90) s.h.shift(); } },
  out(s) { const a = stat(s.h.map(x => x.a)), b = stat(s.h.map(x => x.b)); return a && b ? [['Router: promedio', `${nf(a.avg)} ms`], ['Internet: mínimo', `${nf(b.min)} ms`], ['Internet: promedio', `${nf(b.avg)} ms`], ['Variación', `${nf(b.j)} ms`], ['Pérdida al router', `${nf(a.loss)} %`], ['Pérdida a Internet', `${nf(b.loss)} %`]] : []; },
  say: s => s.reveal ? 'Caso misterioso: ¿Wi-Fi, subida, distancia, proveedor o una red sana? Compara las dos gráficas. Lo que ya se ve mal en la de arriba está dentro de tu casa.' : ({ sana: 'Tiempos bajos, parejos y sin pérdidas. Conviene conocer cómo se ve tu red cuando anda bien, para poder comparar.', wifi: 'El router está a unos metros y aun así tarda y pierde. El problema aparece ya en el primer tramo: es el aire.', subida: 'El router contesta al instante, pero Internet tarda cientos de milisegundos y varía mucho. Los paquetes esperan en la cola de salida.', lejos: 'El tiempo es alto, pero siempre casi igual y sin pérdidas. No hay una falla: es distancia.', cable: 'El tiempo es bueno cuando llega, pero muchos no vuelven. Dentro de la casa está todo bien. Es momento de llamar al proveedor, con esta gráfica en la mano.' } as Record<string, string>)[s.kind],
  draw(g, s) {
    const max = Math.max(40, ...s.h.map(x => x.b)) * 1.1, x0 = 8, W = 74, m = g.w < 560;
    ([['Ping al router', 'a', 5], ['Ping a Internet', 'b', 53]] as [string, 'a' | 'b', number][]).forEach(([t, k, y]) => {
      const H = 37, Y = (q: number) => y + 5 + H - (q / max) * H; g.text(x0, y, t, { al: 'left', b: true, c: 'ink-2' }); for (const q of [0, max / 2 / 1.1, max / 1.1]) { g.line(x0, Y(q), x0 + W, Y(q), 'line', 1); g.text(x0 - 1.2, Y(q), nf(q), { al: 'right', size: 12, mono: true, c: 'ink-2' }); }
      const X = (i: number) => x0 + (W * (i + .5)) / 90, bins = Array(18).fill(0) as number[]; s.h.forEach((p, i) => { const q = p[k]; if (q < 0) { g.rect(X(i) - .35, y + 5, .7, H, { c: 'bad', a: .35, r: 1 }); return; } g.line(X(i), Y(0), X(i), Y(q), 'acc', 1.5, [], .35); g.dot(X(i), Y(q), m ? 2.4 : 3.4, { c: 'acc' }); bins[Math.min(17, Math.floor((q / max) * 18))]++; });
      const top = Math.max(1, ...bins); bins.forEach((n, i) => { if (n) g.rect(85, Y(((i + 1) * max) / 18) + .2, (12 * n) / top, H / 18 - .4, { c: 'p2', r: 2 }); });
    }); g.text(85, 5, m ? 'reparto' : 'cómo se reparten', { al: 'left', size: 12, c: 'ink-2' }); g.rect(x0, 97, 1.4, 2.4, { c: 'bad', a: .5, r: 1 }); g.text(x0 + 2.4, 98.3, 'perdido', { al: 'left', size: 12, c: 'ink-2' });
  },
});
