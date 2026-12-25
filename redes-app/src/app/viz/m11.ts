import { Tone, clamp, nf, viz } from './viz';

type P3 = [number, number, number];
interface Falso { t: number }
const CY = 11, at = (ms: number) => 1.9 + ms / 60;
/** Gana la primera oferta que llega. */
export const gana = (v: { a: number; b: number; snoop: boolean }) => (v.snoop || v.a <= v.b ? 'bueno' : 'falso');
export const INTRUSO = viz<Falso>({
  alt: 'Una red con dos servidores DHCP, uno legítimo y uno intruso. El cliente acepta la primera oferta.', h: 510, hm: 430, cam: [22, 40, 16], look: [0, 0, .2],
  ctl: [{ k: 'range', id: 'a', label: 'Demora del servidor legítimo', min: 10, max: 150, step: 10, v: 90, fmt: n => `${n} ms` }, { k: 'range', id: 'b', label: 'Demora del intruso', min: 10, max: 150, step: 10, v: 30, fmt: n => `${n} ms` }, { k: 'flag', id: 'snoop', label: 'El switch filtra ofertas (DHCP snooping)', v: false }],
  init: () => ({ t: 0 }), tick(s, dt) { s.t = (s.t + dt) % CY; },
  out(s, v) { const w = gana(v), got = s.t > 6.2; return [['Dirección recibida', !got ? '—' : w === 'bueno' ? '192.168.1.50' : '192.168.1.66'], ['Puerta de enlace', !got ? '—' : w === 'bueno' ? '192.168.1.1' : '192.168.1.200'], ['Quién ve el tráfico', !got ? '—' : w === 'bueno' ? 'Solo el router' : 'El intruso']]; },
  say(s, v) { const w = gana(v); return s.t < 1.4 ? 'El teléfono no tiene dirección ni conoce a nadie. Grita a toda la red: ¿hay un servidor DHCP?' : s.t < 4.7 ? (v.snoop ? 'Los dos contestan. El switch solo acepta ofertas que entren por el puerto del servidor legítimo, y descarta la otra.' : 'Los dos contestan. Nada en la oferta permite saber cuál es la verdadera.') : s.t < 6.2 ? 'El teléfono acepta la primera que llegó y lo anuncia a todos, para que el otro servidor recupere su oferta.' : w === 'bueno' ? 'La configuración es la correcta: el tráfico sale por el router.' : 'La dirección funciona y las páginas abren, así que nadie sospecha. Pero la puerta de enlace es el intruso, y todo el tráfico pasa primero por él.'; },
  scene(k) {
    const S: P3 = [0, 0, 0], P: Record<string, P3> = { c: [-5, 0, 1.6], a: [-1.4, 0, -4], b: [4, 0, 3.2], r: [4.6, 0, -2.2], x: [-2.2, 0, 4.4] };
    const sw = k.dev('switch', S, 'Switch'), c = k.dev('phone', P['c'], 'Cliente', { s: 1.3 }); k.dev('server', P['a'], 'Servidor legítimo').tint('p3'); const bad = k.dev('laptop', P['b'], 'Intruso', { s: 1.2 }); bad.tint('bad'); k.dev('router', P['r'], 'Router'); k.dev('pc', P['x'], 'Otro equipo');
    const L = Object.fromEntries(Object.entries(P).map(([i, p]) => [i, k.path([[p[0], .12, p[2]], [0, .12, 0]], 'body-2', { r: .045 })])), pk = Array.from({ length: 5 }, () => k.pkt('p1', .42)), offA = k.pkt('p3', .46), offB = k.pkt('bad', .46), ta = k.tag('oferta', offA, .5, 'p3'), tb = k.tag('oferta', offB, .5, 'bad'), data = Array.from({ length: 6 }, () => k.pkt('p2', .32)); void ta;
    const two = (m: ReturnType<typeof k.pkt>, a: string, b: string, u: number) => { if (u < 0 || u > 1) m.visible = false; else if (u < .5) k.go(m, L[a], u * 2, .3); else k.go(m, L[b], 2 - u * 2, .3); };
    return (s, v) => {
      const t = s.t, w = gana(v), ids = ['a', 'b', 'r', 'x']; pk.forEach((m, i) => { m.visible = false; const cast = (u: number, tone: Tone) => { k.tint(m, tone, 1, .35); if (i === 0) k.go(m, L['c'], u < .5 ? u * 2 : -1, .3); else if (u >= .5) k.go(m, L[ids[i - 1]], 2 - u * 2, .3); }; if (t < 1.4) cast(t / 1.4, 'p1'); else if (t > 4.7 && t < 6) cast((t - 4.7) / 1.3, w === 'bueno' ? 'p3' : 'bad'); });
      const ua = (t - at(v.a) + .5) / 1.1, ub = (t - at(v.b) + .5) / 1.1; two(offA, 'a', 'c', ua); two(offB, 'b', 'c', v.snoop && ub > .5 ? -1 : ub); tb.set(v.snoop && ub > .4 && ub < .5 ? 'bloqueada' : 'oferta', 'bad'); k.tint(sw.body, v.snoop && ub > .4 && ub < .8 ? 'bad' : v.snoop ? 'p3' : 'body');
      c.tint(t > 6 ? (w === 'bueno' ? 'ok' : 'bad') : undefined); data.forEach((m, i) => { const u = (t - 6.6 - i * .5) / 1.6; if (w === 'bueno') two(m, 'c', 'r', u); else if (u < .5) two(m, 'c', 'b', u * 2); else two(m, 'b', 'r', u * 2 - 1); if (t < 6.6) m.visible = false; });
    };
  },
});

export interface Cafe { ip: { leave: number; free: number }[]; min: number; ok: number; no: number; hist: [number, number][]; acc: number }
/** Minutos que la dirección sigue reservada después de que el cliente se fue: renueva cada mitad del plazo. */
export const resto = (stay: number, lease: number) => lease - (stay % (lease / 2));
export const cafeInit = (): Cafe => ({ ip: [], min: 0, ok: 0, no: 0, hist: [], acc: 0 });
export function cafeStep(s: Cafe, o: { pool: number; rate: number; stay: number; lease: number }) {
  s.min++; s.ip = s.ip.slice(0, o.pool); while (s.ip.length < o.pool) s.ip.push({ leave: 0, free: 0 });
  let n = 0, p = Math.exp(-o.rate / 60), q = Math.random(); while (q > p) { n++; q *= Math.random(); }
  while (n--) { const f = s.ip.find(x => x.free <= s.min); if (!f) { s.no++; continue; } const stay = Math.max(3, Math.round(-Math.log(1 - Math.random()) * o.stay)); f.leave = s.min + stay; f.free = f.leave + resto(stay, o.lease); s.ok++; }
  if (s.min % 6 === 0) { s.hist.push([s.ip.filter(x => x.leave > s.min).length, s.ip.filter(x => x.free > s.min).length]); if (s.hist.length > 160) s.hist.shift(); }
}
export const CAFE = viz<Cafe>({
  alt: 'Las direcciones de un café: en uso, reservadas por clientes que ya se fueron y libres.', h: 450, hm: 440,
  ctl: [
    { k: 'range', id: 'pool', label: 'Direcciones para repartir', min: 20, max: 240, step: 10, v: 100 }, { k: 'range', id: 'rate', label: 'Clientes por hora', min: 5, max: 120, step: 5, v: 60 }, { k: 'range', id: 'stay', label: 'Cuánto se quedan', min: 10, max: 180, step: 10, v: 40, fmt: n => `${n} min` },
    { k: 'pick', id: 'lease', label: 'Plazo del préstamo', opts: [['30', '30 minutos'], ['60', '1 hora'], ['240', '4 horas'], ['480', '8 horas'], ['1440', '1 día']], v: '480' },
  ],
  init: cafeInit, tick(s, dt, v) { s.acc += dt * 20; while (s.acc >= 1) { s.acc--; cafeStep(s, { pool: v.pool, rate: v.rate, stay: v.stay, lease: +v.lease }); } },
  out: s => [['Hora de la simulación', `día ${Math.floor(s.min / 1440) + 1}, ${String(Math.floor(s.min / 60) % 24).padStart(2, '0')}:00`], ['Clientes conectados', nf(s.ip.filter(x => x.leave > s.min).length)], ['Se fueron sin conexión', `${nf(s.no)} (${nf((100 * s.no) / Math.max(1, s.ok + s.no))} %)`]],
  say(s, v) { const u = s.ip.filter(x => x.leave > s.min).length, r = s.ip.filter(x => x.free > s.min).length - u; return s.ip.length && u + r >= v.pool ? (r > u ? `No queda ninguna dirección, y ${r} están guardadas para gente que ya se fue. El problema no es la cantidad: es el plazo.` : 'Están casi todas en uso de verdad. Acortar el plazo no alcanza: hay que ampliar el rango.') : +v.lease <= 60 ? 'Con un plazo corto, las direcciones vuelven rápido. El costo es un poco más de tráfico por renovaciones.' : 'Todavía hay lugar. Espera: las reservas de quienes se van se acumulan con las horas.'; },
  draw(g, s) {
    const m = g.w < 560, cols = m ? 16 : 30, n = s.ip.length, cw = 92 / cols, ch = (m ? 56 : 52) / Math.max(1, Math.ceil(240 / cols)); s.ip.forEach((x, i) => { const st = x.leave > s.min ? 'acc' : x.free > s.min ? 'p2' : 'line'; g.rect(4 + (i % cols) * cw + cw * .08, 3 + Math.floor(i / cols) * ch + ch * .1, cw * .84, ch * .8, { c: st, a: st === 'line' ? .6 : 1, r: 3 }); });
    ([['En uso', 'acc'], ['Reservada, sin nadie', 'p2'], ['Libre', 'line']] as [string, Tone][]).forEach(([t, c], i) => { const x = [4, m ? 23 : 15, m ? 68 : 36][i]; g.dot(x + 1, 64, 5, { c }); g.text(x + (m ? 4 : 2.5), 64, t, { al: 'left', size: 13, c: 'ink-2' }); });
    const X = (i: number) => 4 + (92 * i) / 160, Y = (q: number) => 97 - (q / Math.max(20, n)) * 26; g.line(4, 97, 96, 97, 'line', 1); g.line(4, 71, 96, 71, 'bad', 1.5, [5, 4]); g.text(96, 68.6, 'límite', { al: 'right', size: 12, c: 'bad' });
    if (s.hist.length > 1) { g.poly(s.hist.map((h, i) => [X(i), Y(h[1])]), 'p2', 2.5); g.poly(s.hist.map((h, i) => [X(i), Y(h[0])]), 'acc', 2.5); } void clamp;
  },
});
