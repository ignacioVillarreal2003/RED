import { clamp, nf, viz } from './viz';

/** Ganancia relativa de cada antena. `t`: ángulo desde la vertical; `p`: giro alrededor del eje. */
export const gain = (kind: string, n: number, dir: number, tilt: number, t: number, p: number): number => {
  if (kind === 'iso') return 1;
  if (kind === 'dipolo') return Math.sin(t) ** 2;
  if (kind === 'omni') { const x = (Math.PI * n * Math.cos(t)) / 2, a = Math.abs(x) < 1e-3 ? 1 : (Math.sin(x) / x) ** 2; return a * Math.sin(t) ** 2; }
  const T = Math.PI / 2 - tilt, c = Math.sin(t) * Math.sin(T) * Math.cos(p - dir) + Math.cos(t) * Math.cos(T);
  return c > 0 ? c ** (n * n) + .004 : .004;
};
/** Cuánto supera la mejor dirección al promedio: es la ganancia, en dBi. */
export const mean = (f: (t: number, p: number) => number) => { let s = 0, w = 0; for (let i = 0; i < 40; i++) for (let j = 0; j < 40; j++) { const t = ((i + .5) * Math.PI) / 40, a = Math.sin(t); s += f(t, (j * Math.PI) / 20) * a; w += a; } return s / w; };
const PHONES: [string, number, number, number][] = [['Al frente', 4.4, 0, 0], ['Atrás', -4.4, 0, 0], ['Piso de arriba', .6, 3.4, 0]];
const level = (v: { kind: string; n: number; dir: number; tilt: number }, i: number) => {
  const f = (t: number, p: number) => gain(v.kind, v.n, (v.dir * Math.PI) / 180, (v.tilt * Math.PI) / 180, t, p), [, x, y, z] = PHONES[i], r = Math.hypot(x, y, z);
  return 20 + 10 * Math.log10(Math.max(f(Math.acos(y / r), Math.atan2(z, x)), 1e-3) / mean(f)) - 40.05 - 20 * Math.log10(5000 / 2400) - 20 * Math.log10(r * 3) - (i === 2 ? 12 : 0);
};
export const ANTENA = viz({
  alt: 'Una antena rodeada por la forma en que reparte su energía, y tres teléfonos en distintas posiciones.', h: 500, hm: 430, cam: [30, 20, 16], look: [0, 1.7, 0],
  ctl: [
    { k: 'pick', id: 'kind', label: 'Antena', opts: [['iso', 'Ideal: igual en todas direcciones'], ['dipolo', 'Varilla de un router común'], ['omni', 'Omnidireccional de alta ganancia'], ['dir', 'Direccional o con haz dirigido']], v: 'dipolo' },
    { k: 'range', id: 'n', label: 'Concentración', min: 2, max: 6, v: 3, if: v => v.kind === 'omni' || v.kind === 'dir' },
    { k: 'range', id: 'dir', label: 'Giro', min: -180, max: 180, step: 10, v: 0, fmt: n => `${n}°`, if: v => v.kind === 'dir' }, { k: 'range', id: 'tilt', label: 'Inclinación', min: -30, max: 90, step: 5, v: 0, fmt: n => `${n}°`, if: v => v.kind === 'dir' },
  ],
  out(_s, v) { const f = (t: number, p: number) => gain(v.kind, v.n, 0, 0, t, p); return [['Ganancia máxima', `${nf(10 * Math.log10(1.004 / mean(f)), 1)} dBi`], ...PHONES.map(([n], i) => [n, `${nf(level(v, i))} dBm`] as [string, string])]; },
  say: (_s, v) => ({ iso: 'No existe, pero sirve de referencia: reparte la energía en una esfera perfecta. Las demás se comparan con ella.', dipolo: 'Una varilla vertical irradia hacia los costados y casi nada hacia arriba. Por eso el piso de arriba recibe tan poco. Acostar una de las antenas ayuda.', omni: 'Aplasta la rosca: más alcance en el mismo piso y todavía menos arriba y abajo. La energía es la misma, repartida de otro modo.', dir: 'Toda la energía va hacia un lado. Gíralo hacia cada teléfono y mira qué pasa con los otros dos. Los routers modernos hacen algo parecido, y cambian de dirección miles de veces por segundo.' } as Record<string, string>)[v.kind],
  scene(k) {
    k.dev('home', [0, .55, 0], ''); k.box([1.6, .12, 1], 'body-2', [0, .5, 0]); k.cyl(.06, .5, 'body-2', [0, .25, 0]);
    const S = k.surface(56, 72, 'acc', .42), O = 1.35, ph = PHONES.map(([n, x, y, z]) => k.dev('phone', [x, y + (y ? .25 : .6), z], n, { up: 1.15 })); k.box([4.2, .06, 2.4], 'body', [.6, 3.55, 0], { a: .5 });
    const rays = PHONES.map(([, x, y, z]) => k.path([[0, O, 0], [x, y + (y ? .65 : 1), z]], 'line', { r: .02, flat: true })); let key = '';
    return (_s, v) => {
      const now = JSON.stringify(v);
      if (now !== key) { key = now; const f = (t: number, p: number) => gain(v.kind, v.n, (v.dir * Math.PI) / 180, (v.tilt * Math.PI) / 180, t, p), m = mean(f);
        S.set((i, j) => { const t = (i * Math.PI) / 56, p = (j * Math.PI) / 36, r = 1.25 * Math.sqrt(Math.min(f(t, p) / m, 14)); return [r * Math.sin(t) * Math.cos(p), O + r * Math.cos(t), r * Math.sin(t) * Math.sin(p)]; }); }
      ph.forEach((d, i) => { const l = level(v, i), tone = l > -56 ? 'ok' : l > -70 ? 'p2' : 'bad'; d.tint(tone); d.tag.set(`${PHONES[i][0]}: ${nf(l)} dBm`); rays[i].tint(tone, .8); });
    };
  },
});

interface St { bo: number; cw: number; tx: number; hit: boolean; ok: number }
export interface Air { st: St[]; slot: number; good: number; bad: number; idle: number; log: Uint8Array[]; hold: number; left: number; acc: number }
const LEN = 30, RTS = 3;
const draw0 = (cw: number) => 1 + Math.floor(Math.random() * cw);
export const airInit = (n: number): Air => ({ st: Array.from({ length: n }, () => ({ bo: draw0(16), cw: 16, tx: 0, hit: false, ok: 0 })), slot: 0, good: 0, bad: 0, idle: 0, log: [], hold: -1, left: 0, acc: 0 });
/** Un turno de 9 microsegundos. Cada equipo decide con lo que oía en el turno anterior. */
export function airStep(s: Air, hidden: boolean, rts: boolean) {
  const n = s.st.length, side = (i: number) => (hidden ? (i < n / 2 ? 0 : 1) : 0), was = s.st.map(x => x.tx > 0), hold = s.hold;
  s.st.forEach((x, i) => { if (was[i] || hold >= 0 || was.some((b, j) => b && side(j) === side(i))) return; if (x.bo > 0) x.bo--; if (x.bo === 0) { x.tx = rts ? RTS : LEN; x.hit = false; } });
  const on = s.st.map((x, i) => (x.tx > 0 ? i : -1)).filter(i => i >= 0), row = new Uint8Array(n);
  if (hold >= 0) { row[hold] = 1; if (--s.left <= 0) { const x = s.st[hold]; x.ok++; s.good += LEN; x.cw = 16; x.bo = draw0(16); s.hold = -1; } }
  if (on.length > 1) on.forEach(i => { s.st[i].hit = true; });
  for (const i of on) {
    const x = s.st[i]; row[i] = x.hit ? 2 : rts ? 3 : 1; x.tx--;
    if (x.tx === 0) { if (x.hit) { x.cw = Math.min(1024, x.cw * 2); x.bo = draw0(x.cw); } else if (rts) { s.hold = i; s.left = LEN; } else { x.ok++; s.good += LEN; x.cw = 16; x.bo = draw0(16); } }
  }
  if (row.some(k => k === 2)) s.bad++; else if (!on.length && hold < 0) s.idle++;
  s.slot++; s.log.push(row); if (s.log.length > 260) s.log.shift();
}
export const AIRE = viz<Air>({
  alt: 'Línea de tiempo del aire: cada fila es un equipo, con sus envíos correctos y sus colisiones.', h: 460, hm: 440,
  ctl: [
    { k: 'range', id: 'n', label: 'Equipos que quieren enviar', min: 2, max: 10, v: 4, reset: true }, { k: 'range', id: 'v', label: 'Cámara lenta', min: 10, max: 160, step: 10, v: 60, fmt: n => `${n} turnos por segundo` },
    { k: 'flag', id: 'hid', label: 'Dos grupos que no se oyen entre sí', v: false, reset: true }, { k: 'flag', id: 'rts', label: 'Pedir permiso antes (RTS/CTS)', v: false, reset: true },
  ],
  init: v => airInit(v.n),
  tick(s, dt, v) { s.acc += dt * v.v; while (s.acc >= 1) { s.acc--; airStep(s, v.hid, v.rts); } },
  out(s) { const t = Math.max(1, s.slot); return [['Tiempo útil', `${nf((100 * s.good) / t)} %`], ['Perdido en colisiones', `${nf((100 * s.bad) / t)} %`], ['Mensajes entregados', nf(s.st.reduce((a, x) => a + x.ok, 0))]]; },
  say(s, v) { const c = s.bad / Math.max(1, s.slot); return v.hid && !v.rts ? 'Cada grupo cree que el aire está libre, porque no oye al otro. Los mensajes chocan en el punto de acceso, que oye a los dos. Es el problema del nodo oculto.' : v.hid ? 'Ahora cada equipo manda un pedido muy corto. El punto de acceso contesta y ese permiso lo oyen todos. Si algo choca, es el pedido, que casi no cuesta.' : c > .15 ? 'Con tantos equipos, es común que dos terminen su cuenta a la vez. Quien choca elige una espera el doble de larga.' : 'Todos esperan un número al azar de turnos. El primero en llegar a cero habla y los demás congelan su cuenta.'; },
  draw(g, s, v) {
    const n = s.st.length, L = g.w < 560 ? 120 : 220, x0 = 13, W = 74, rowH = Math.min(12, 78 / n), y0 = 8 + (78 - rowH * n) / 2, log = s.log.slice(-L), cw = W / L;
    if (v.hid) { const m = Math.ceil(n / 2); g.rect(1, y0 - 1.5, 98, rowH * m + 1, { line: 'line', r: 8 }); g.rect(1, y0 + rowH * m + .5, 98, rowH * (n - m) + 1, { line: 'line', r: 8 }); }
    s.st.forEach((x, i) => {
      const y = y0 + i * rowH, h = rowH * .62; g.text(7, y + h / 2, `E${i + 1}`, { b: true }); g.line(x0, y + h, x0 + W, y + h, 'line', 1);
      let a = 0; while (a < log.length) { let b = a; while (b < log.length && log[b][i] === log[a][i]) b++; const k = log[a][i]; if (k) g.rect(x0 + W - (log.length - a) * cw, y, (b - a) * cw, h, { c: k === 2 ? 'bad' : k === 3 ? 'p2' : 'acc', r: 2 }); a = b; }
      const busy = x.tx > 0 || s.hold === i; g.text(93, y + h / 2, busy ? 'habla' : String(x.bo), { mono: !busy, b: true, c: busy ? 'acc' : 'ink-2' });
    });
    g.text(93, 4, 'espera', { c: 'ink-2', size: 13 }); const ly = 95, lg: [string, 'acc' | 'bad' | 'p2'][] = [['Entregado', 'acc'], ['Colisión', 'bad'], ...(v.rts ? [['Pedido', 'p2'] as [string, 'p2']] : [])]; lg.forEach(([t, c], i) => { const x = 14 + i * (g.w < 560 ? 28 : 17); g.dot(x, ly, 5, { c }); g.text(x + (g.w < 560 ? 3.5 : 1.6), ly, t, { al: 'left', size: 13 }); }); void clamp;
  },
});
