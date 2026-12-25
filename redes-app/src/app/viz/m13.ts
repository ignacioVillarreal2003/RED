import { Tone, clamp, viz } from './viz';

type P3 = [number, number, number];
const H: [string, string, string, 'pc' | 'laptop' | 'server' | 'phone' | 'router'][] = [['PC 1', '.10', 'AA', 'pc'], ['PC 2', '.11', 'BB', 'pc'], ['Notebook', '.12', 'CC', 'laptop'], ['Servidor', '.13', 'DD', 'server'], ['Teléfono', '.14', 'EE', 'phone'], ['Router', '.1', 'FF', 'router']];
const pos = (i: number): P3 => { const a = Math.PI + (i * Math.PI) / 3; return [Math.cos(a) * 5.2, 0, Math.sin(a) * 4.1]; };
const dest = (v: { to: string }) => (v.to === 'fuera' ? 5 : +v.to);
export const GRITO = viz({
  alt: 'Seis equipos alrededor de un switch. Una pregunta ARP llega a todos y la respuesta vuelve a uno solo.', h: 520, hm: 440, cam: [0, 42, 17], look: [0, 0, .3],
  ctl: [{ k: 'pick', id: 'to', label: 'PC 1 quiere hablar con', opts: [['1', 'PC 2 (192.168.1.11)'], ['2', 'Notebook (192.168.1.12)'], ['3', 'Servidor (192.168.1.13)'], ['4', 'Teléfono (192.168.1.14)'], ['fuera', 'Un sitio de Internet']], v: '3' }],
  steps: [
    { t: 'Falta un dato', x: 'PC 1 sabe la dirección IP, pero para armar la trama necesita una MAC. Mira su tabla y no la encuentra. Si el destino está afuera, busca la del router.', d: 1.6 }, { t: 'Pregunta a todos', x: 'Envía la pregunta a la dirección de difusión. El switch la copia por todos los puertos.', d: 2.6 },
    { t: 'Todos la leen', x: 'Cada equipo tiene que abrirla para saber si es para él. Los que no son, la descartan. De paso, el dueño anota la MAC de PC 1.', d: 1.8 }, { t: 'Contesta uno solo', x: 'La respuesta ya no necesita gritar: va directo a PC 1, y el switch la envía por un solo cable.', d: 2.4 },
    { t: 'Queda anotado', x: 'PC 1 guarda la pareja en su tabla. Durante unos minutos no va a preguntar de nuevo.', d: 1.6 }, { t: 'Ahora sí, los datos', x: 'Las tramas van directo. Nadie más las ve pasar.', d: 4 },
  ],
  out(_s, v, e) { const i = dest(v), ok = e.step > 3; return [['Tabla ARP de PC 1', ok ? `192.168.1${H[i][1]} → ${H[i][2]}` : 'sin datos'], ['Tramas en esta etapa', e.step === 1 ? '1 pregunta, 5 copias' : e.step === 3 ? '1 respuesta' : e.step === 5 ? 'datos, un solo destino' : '—']]; },
  scene(k) {
    const sw = k.dev('switch', [0, 0, 0], 'Switch'), D = H.map(([n, ip, , t], i) => k.dev(t, pos(i), `${n} ${ip}`, { s: 1.15 })), L = H.map((_, i) => { const p = pos(i); return k.path([[p[0], .1, p[2]], [0, .1, 0]], 'body-2', { r: .05 }); }), pk = H.map(() => k.pkt('p2', .46)); void sw;
    return (_s, v, e) => {
      const d = dest(v), i = e.step, q = e.k; pk.forEach(m => { m.visible = false; }); D.forEach((x, j) => x.tint(j === 0 ? 'acc' : i === 2 ? (j === d ? 'ok' : q > .4 ? 'body-2' : 'p2') : i > 2 && j === d ? 'ok' : undefined)); L.forEach((l, j) => l.tint((i === 1) || (i > 2 && i !== 4 && (j === 0 || j === d)) ? (i === 1 ? 'p2' : 'ok') : 'body-2'));
      const go = (m: typeof pk[0], a: number, b: number, u: number, t: Tone) => { k.tint(m, t, 1, .35); if (u < .5) k.go(m, L[a], u * 2, .3); else k.go(m, L[b], 2 - u * 2, .3); };
      if (i === 1) { if (q < .5) go(pk[0], 0, 0, q, 'p2'); else if (q < 1) for (let j = 1; j < 6; j++) go(pk[j], 0, j, q, 'p2'); } if (i === 3 && q < 1) go(pk[0], d, 0, q, 'ok'); if (i === 5) for (let j = 0; j < 4; j++) { const u = (e.u * .45 + j / 4) % 1; go(pk[j], j % 2 ? d : 0, j % 2 ? 0 : d, u, j % 2 ? 'ok' : 'acc'); }
    };
  },
});

export interface Engano { t: number; a: string; b: string; next: number; msg: { u: number; to: 'a' | 'b'; ok: boolean }[]; p: { u: number; dir: number; spy: boolean }[]; np: number; read: number; sent: number }
export const enganoInit = (): Engano => ({ t: 0, a: 'RR', b: 'VV', next: .8, msg: [], p: [], np: 0, read: 0, sent: 0 });
export function enganoStep(s: Engano, dt: number, o: { on: boolean; dai: boolean; stat: boolean }) {
  s.t += dt; if (s.t > s.next) { s.next = s.t + 1.6; if (o.on) s.msg.push({ u: 0, to: 'a', ok: !o.dai }, { u: 0, to: 'b', ok: !o.dai }); else { s.a = 'RR'; s.b = 'VV'; } }
  for (const m of s.msg) { m.u += dt; if (m.u >= 1 && m.ok) { if (m.to === 'a') { if (!o.stat) s.a = 'XX'; } else s.b = 'XX'; } } s.msg = s.msg.filter(m => m.u < (m.ok ? 1 : .5)); if (o.dai || !o.on) { if (s.t % 4 < dt) { s.a = 'RR'; s.b = 'VV'; } } if (o.stat) s.a = 'RR';
  s.np -= dt; if (s.np <= 0) { s.np = .7; const dir = s.sent % 2, spy = (dir ? s.b : s.a) === 'XX'; s.p.push({ u: 0, dir, spy }); s.sent++; if (spy) s.read++; } for (const p of s.p) p.u += dt * (p.spy ? .4 : .55); s.p = s.p.filter(p => p.u < 1);
}
export const ENGANO = viz<Engano>({
  alt: 'Una víctima, un router y un atacante. Los avisos ARP falsos desvían el tráfico por el atacante.', h: 480, hm: 460,
  ctl: [{ k: 'flag', id: 'on', label: 'El atacante envía avisos falsos', v: true }, { k: 'flag', id: 'https', label: 'La conexión usa HTTPS', v: false }, { k: 'flag', id: 'stat', label: 'Entrada fija en la víctima', v: false }, { k: 'flag', id: 'dai', label: 'El switch revisa los avisos (DAI)', v: false }],
  init: enganoInit, tick: enganoStep, out: (s, v) => [['Pasan por el atacante', s.p.length ? `${Math.round((100 * s.p.filter(p => p.spy).length) / s.p.length)} %` : '0 %'], ['Qué puede leer', !s.p.some(p => p.spy) ? 'Nada' : v.https ? 'Con quién hablas, no qué dices' : 'Todo']],
  say: (_s, v) => !v.on ? 'Las dos tablas tienen la verdad. El tráfico va directo entre la víctima y el router.' : v.dai ? 'El switch compara cada aviso con las direcciones que entregó DHCP. El aviso dice que .1 está en el puerto del atacante, y eso es mentira: no pasa.' : v.stat ? 'La víctima ya no cree en los avisos, pero el router sí. Queda la mitad del engaño: las respuestas todavía pasan por el atacante.' : v.https ? 'El tráfico sigue desviado, pero va cifrado. El atacante ve paquetes ilegibles, y si intenta hacerse pasar por el sitio, el navegador muestra una advertencia.' : 'ARP cree cualquier respuesta, aunque nadie haya preguntado. A la víctima le dice "yo soy el router", y al router, "yo soy la víctima". Así queda en el medio sin cortar nada.',
  draw(g, s, v) {
    const m = g.w < 560, V: [number, number] = [m ? 16 : 16, 40], R: [number, number] = [m ? 84 : 84, 40], S: [number, number] = [50, 40], A: [number, number] = [50, 76], mix = (a: [number, number], b: [number, number], u: number): [number, number] => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
    for (const p of [V, R, A]) g.line(p[0], p[1], S[0], S[1], 'line', 3);
    const along = (pts: [number, number][], u: number) => { const n = pts.length - 1, i = Math.min(n - 1, Math.floor(u * n)); return mix(pts[i], pts[i + 1], u * n - i); };
    for (const p of s.p) { const r = p.spy ? [V, S, A, S, R] : [V, S, R], q = along(p.dir ? [...r].reverse() : r, p.u); g.dot(q[0], q[1], 7, { c: p.spy ? (v.https ? 'p3' : 'p2') : 'acc' }); if (v.https) g.dot(q[0], q[1], 3, { c: 'bg' }); }
    for (const x of s.msg) { const q = along([A, S, x.to === 'a' ? V : R], x.u); g.rect(q[0] - 1.2, q[1] - 1.6, 2.4, 3.2, { c: 'bad', r: 2 }); }
    g.dev('switch', ...S, '', { size: 44, on: v.dai, c: v.dai ? 'ok' : undefined }); g.dev('laptop', ...V, 'Víctima .10', { on: true }); g.dev('router', ...R, 'Router .1', { on: true }); g.dev('pc', ...A, 'Atacante .66', { on: true, c: 'bad' });
    const tab = (x: number, who: string, l: string, bad: boolean) => { const w = m ? 40 : 28; g.rect(x - w / 2, 5, w, 17, { c: 'bg', line: bad ? 'bad' : 'line', r: 8 }); g.text(x, 9.5, who, { size: 12, c: 'ink-2' }); g.text(x, 16.5, l, { mono: true, b: true, c: bad ? 'bad' : 'ink', size: m ? 13 : 15 }); };
    tab(m ? 23 : 18, 'Tabla de la víctima', `.1 → ${s.a}`, s.a === 'XX'); tab(m ? 77 : 82, 'Tabla del router', `.10 → ${s.b}`, s.b === 'XX');
    if (!m) { g.text(66, 73, 'MAC verdaderas', { al: 'left', size: 13, c: 'ink-2' }); g.text(66, 79, 'router RR   víctima VV', { al: 'left', mono: true, size: 13 }); g.text(66, 84.5, 'atacante XX', { al: 'left', mono: true, size: 13, c: 'bad' }); } void clamp;
  },
});
