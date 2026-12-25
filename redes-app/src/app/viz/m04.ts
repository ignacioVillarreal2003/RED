import { clamp, ease, nf, viz } from './viz';

type P3 = [number, number, number];
const ROUTES: Record<string, { hops: string[]; say: string }> = {
  wifi: { hops: ['ant', 'radio', 'cpu', 'sw', 'wan'], say: 'De la antena al chip de radio, que convierte ondas en bits. El procesador revisa el firewall y traduce la dirección. Después sale por el puerto WAN.' },
  cable: { hops: ['lan', 'sw', 'cpu', 'sw', 'wan'], say: 'Entra por un puerto LAN, pasa por el chip de switch y sube al procesador, porque va hacia otra red. Vuelve a bajar para salir por el puerto WAN.' },
  local: { hops: ['lan', 'sw', 'lan2'], say: 'Entre dos equipos por cable, el chip de switch resuelve todo. El procesador ni se entera: por eso copiar archivos en casa no hace más lento a Internet.' },
  aire: { hops: ['ant', 'radio', 'cpu', 'radio', 'ant2'], say: 'De un teléfono a otro, los datos suben y bajan por el mismo aire. Ocupan el canal dos veces, y la velocidad se reduce más o menos a la mitad.' },
};
const AT: Record<string, P3> = { ant: [-2.3, 1.5, -1.45], ant2: [2.3, 1.5, -1.45], radio: [-1.35, .1, -.55], cpu: [0, .1, -.1], ram: [1, .1, -.5], flash: [1.05, .1, .25], sw: [.1, .1, .75], pwr: [1.95, .1, -.2], wan: [-1.75, .1, 1.25], lan: [-.4, .1, 1.25], lan2: [1.4, .1, 1.25] };
export const ROUTER = viz<{ t: number; x: number }>({
  alt: 'Router doméstico despiezado: tapa, antenas, placa con sus chips y puertos.', h: 520, hm: 430, cam: [-24, 38, 12.5], look: [0, .7, 0],
  ctl: [{ k: 'range', id: 'open', label: 'Separar las piezas', min: 0, max: 100, step: 5, v: 70, fmt: n => `${n} %` }, { k: 'pick', id: 'ruta', label: 'Seguir los datos', opts: [['wifi', 'Del Wi-Fi a Internet'], ['cable', 'Del cable a Internet'], ['local', 'Entre dos equipos por cable'], ['aire', 'Entre dos equipos por Wi-Fi']], v: 'wifi' }],
  parts: [
    { id: 'cpu', name: 'Procesador', info: 'Decide qué hacer con cada paquete: firewall, NAT, DHCP y la página de configuración. Un modelo débil limita la velocidad aunque el plan sea rápido.' },
    { id: 'ram', name: 'Memoria RAM', info: 'Guarda la tabla de conexiones y los paquetes en espera. Se vacía al reiniciar, y por eso apagar y encender resuelve algunos problemas.' },
    { id: 'flash', name: 'Memoria flash', info: 'Conserva el firmware y tu configuración sin electricidad. Es lo que se reescribe al actualizar.' },
    { id: 'radio', name: 'Radio Wi-Fi', info: 'Convierte bits en ondas y al revés. Suele haber una por banda: 2.4, 5 y, en los nuevos, 6 GHz.' },
    { id: 'sw', name: 'Chip de switch', info: 'Une los puertos LAN entre sí y con el procesador. Mira direcciones MAC, igual que un switch separado.' },
    { id: 'pwr', name: 'Alimentación', info: 'Reguladores que bajan los 12 V del transformador a los voltajes de cada chip. Es lo primero que envejece con el calor.' },
    { id: 'lan', name: 'Puertos LAN', info: 'Para los equipos de la casa. Son equivalentes: da lo mismo cuál uses.' },
    { id: 'wan', name: 'Puerto WAN', info: 'El único que mira hacia afuera. Separa tu red de la del proveedor.' },
    { id: 'ant', name: 'Antenas', info: 'Varias antenas permiten enviar flujos distintos a la vez y dirigir la señal. No dan un alcance infinito: la pared sigue ahí.' },
  ],
  init: () => ({ t: 0, x: .7 }),
  tick(s, dt, v) { s.t += dt; s.x += (v.open / 100 - s.x) * Math.min(1, dt * 6); },
  say: (_s, v) => ROUTES[v.ruta].say,
  scene(k, s) {
    s.x = Math.max(s.x, .001);
    const base = k.group(), board = k.group(), lid = k.group(), up: Record<string, ReturnType<typeof k.box>> = {};
    k.box([5.2, .16, 3.1], 'body', [0, 0, 0], { to: base }); k.box([4.8, .07, 2.7], 'p3', [0, 0, 0], { to: board, r: .02 });
    const chip = (id: string, size: P3, tone: 'ink' | 'ink-2' | 'body-2') => { const [x, , z] = AT[id]; up[id] = k.box(size, tone, [x, .1, z], { to: board, part: id, r: .02 }); };
    chip('cpu', [.75, .14, .75], 'ink'); chip('ram', [.55, .1, .4], 'ink'); chip('flash', [.4, .1, .3], 'ink'); chip('radio', [.7, .14, .6], 'body-2'); chip('sw', [.6, .12, .5], 'ink'); chip('pwr', [.5, .2, .6], 'body-2');
    for (let i = 0; i < 4; i++) k.box([.46, .34, .4], 'body-2', [-.4 + i * .6, .2, 1.25], { to: board, part: 'lan', r: .02 }); up['wan'] = k.box([.46, .34, .4], 'p2', [-1.75, .2, 1.25], { to: board, part: 'wan', r: .02 });
    const line = (a: string, b: string) => { const p = AT[a], q = AT[b]; return k.path([[p[0], .06, p[2]], [q[0], .06, p[2]], [q[0], .06, q[2]]], 'p2', { r: .02, to: board, flat: true }); }; line('radio', 'cpu'); line('ram', 'cpu'); line('flash', 'cpu'); line('sw', 'cpu'); line('wan', 'sw');
    k.box([5.2, .14, 3.1], 'body', [0, 0, 0], { to: lid, a: .42 }); for (let i = 0; i < 9; i++) k.box([.06, .03, 1.6], 'body-2', [-1.2 + i * .3, .075, -.2], { to: lid, r: 0 });
    const ants = [-2.3, -.8, .8, 2.3].map(x => k.cyl(.09, 2, 'body-2', [x, 1, -1.5], { part: 'ant' })); k.tag('Antenas', ants[1], 1.2);
    const names: [string, string][] = [['cpu', 'Procesador'], ['radio', 'Radio'], ['sw', 'Switch'], ['wan', 'WAN'], ['ram', 'RAM']], tags = names.map(([i, n]) => k.tag(n, up[i], .42)); const tl = k.tag('Puertos LAN', [1, 0, 1.5], .5);
    const pk = Array.from({ length: 4 }, (_, i) => k.pkt(i % 2 ? 'p2' : 'p1', .22));
    return (st, v, e) => {
      const o = ease(st.x); base.position.y = .1; board.position.y = .26 + o * .75; lid.position.y = .62 + o * 2.6; ants.forEach(a => { a.position.y = 1.35 + o * .5; }); tl.at.position.y = board.position.y; [...tags, tl].forEach(t => t.show(st.x > .25));
      for (const [i, m] of Object.entries(up)) k.tint(m, e.sel === i ? 'acc' : i === 'wan' ? 'p2' : i === 'radio' || i === 'pwr' ? 'body-2' : 'ink');
      const hops = ROUTES[v.ruta].hops; pk.forEach((m, i) => {
        const u = ((st.t * .28 + i / 4) % 1) * (hops.length - 1), j = Math.min(hops.length - 2, Math.floor(u)), f = clamp((u - j) * 1.35), a = AT[hops[j]], b = AT[hops[j + 1]], y = (q: P3) => (q[1] > 1 ? 2 + o * .5 : board.position.y + .3);
        m.visible = st.x > .2; m.position.set(a[0] + (b[0] - a[0]) * f, y(a) + (y(b) - y(a)) * f, a[2] + (b[2] - a[2]) * f);
      });
    };
  },
});

interface Cola { q: number[]; game: { born: number; at: number }[]; hist: number[]; t: number; srv: number; ng: number; pts: { k: number; u: number }[]; bulk: number; turn: number; gq: number[] }
/** Milisegundos que tarda en salir un paquete de 1500 bytes por una subida de 10 Mbps. */
const MS = 1.2;
export const NOCHE = viz<Cola>({
  alt: 'La cola de salida de un router, con paquetes de un juego atrapados detrás de una copia de seguridad.', h: 440, hm: 440,
  ctl: [
    { k: 'range', id: 'buf', label: 'Tamaño de la cola', min: 20, max: 200, step: 20, v: 160, fmt: n => `${n} paquetes` },
    { k: 'flag', id: 'bulk', label: 'Copia de seguridad subiendo', v: true }, { k: 'flag', id: 'sqm', label: 'Colas separadas (SQM)', v: false },
  ],
  init: () => ({ q: [], gq: [], game: [], hist: [], t: 0, srv: 0, ng: 0, pts: [], bulk: 1, turn: 0 }),
  tick(s, dt, v) {
    s.t += dt; for (const p of s.pts) p.u += dt * 1.6; s.pts = s.pts.filter(p => p.u < 1);
    // El video y la copia: TCP llena la cola hasta que algo se descarta, y entonces afloja.
    if (v.bulk) { for (let i = 0; i < 5; i++) if (s.q.length < v.buf * s.bulk && Math.random() < dt * 60) s.q.push(0); if (s.q.length >= v.buf * .98) s.bulk = .72; s.bulk = Math.min(1, s.bulk + dt * .06); }
    s.ng -= dt; if (s.ng <= 0) { s.ng = .55; (v.sqm ? s.gq : s.q).push(1); }
    s.srv += dt * 26;
    while (s.srv >= 1) { s.srv--; if (!v.sqm && s.gq.length) s.q.unshift(...s.gq.splice(0)); const p = v.sqm && s.gq.length ? s.gq.shift() : s.q.shift(); if (p !== undefined) s.pts.push({ k: p, u: 0 }); if (v.sqm && s.q.length > 24 && Math.random() < .5) s.q.shift(); }
    s.turn += dt; if (s.turn > .12) { s.turn = 0; s.hist.push(wait(s, v)); if (s.hist.length > 170) s.hist.shift(); }
  },
  out: (s, v) => [['Retraso del juego', `${nf(15 + wait(s, v))} ms`], ['Esperando en la cola', `${s.q.length + s.gq.length} paquetes`], ['Uso de la subida', v.bulk ? '100 %' : '4 %']],
  say(s, v) { const w = wait(s, v); return !v.bulk ? 'Sin la copia, el juego sale apenas llega. La conexión casi no se usa y el retraso es mínimo.' : v.sqm ? 'Cada conversación tiene su propia fila. El paquete del juego es pequeño y sale primero. La copia sigue usando todo lo que sobra.' : w > 120 ? 'La copia llenó la cola. El juego usa menos del 1 % de la conexión y aun así espera detrás de todo. Más memoria en el router lo empeora.' : 'Con una cola corta, la espera baja, pero la copia pierde paquetes y a veces no aprovecha toda la conexión.'; },
  draw(g, s, v) {
    const m = g.w < 560, cols = m ? 14 : 25, rows = Math.ceil(200 / cols), x0 = m ? 20 : 22, W = m ? 58 : 52, cw = W / cols, ch = 46 / rows, y0 = 8;
    g.dev('phone', 8, 18, m ? 'Juego' : 'Juego', { c: 'p2', on: true, size: 42 }); g.dev('pc', 8, 43, 'Copia', { c: v.bulk ? 'p1' : undefined, size: 42, a: v.bulk ? 1 : .5 }); g.dev('cloud', 92, 30, 'Internet', { size: 42 });
    g.rect(x0 - 1, y0 - 1.5, W + 2, 48.5, { line: 'line', c: 'bg', r: 8 }); g.text(x0, 3, v.sqm ? 'Colas del router' : 'Cola del router', { al: 'left', b: true, c: 'ink-2' });
    for (let i = 0; i < 200; i++) { const c = cols - 1 - (i % cols), r = Math.floor(i / cols), k = s.q[i], off = i >= v.buf; if (off) continue; g.rect(x0 + c * cw + cw * .1, y0 + r * ch + ch * .12 + (v.sqm ? 6 : 0) * (r < rows - 2 ? 1 : 0), cw * .8, ch * .72, { c: k === undefined ? 'line' : k ? 'p2' : 'p1', a: k === undefined ? .35 : 1, r: 3 }); }
    if (v.sqm) { g.rect(x0, y0 - .5, W, 5, { c: 'soft', r: 4 }); s.gq.forEach((_, i) => g.rect(x0 + W - (i + 1) * cw, y0 + .3, cw * .8, ch * .72, { c: 'p2', r: 3 })); }
    for (const p of s.pts) g.dot(x0 + W + 1 + p.u * (87 - x0 - W), 30, p.k ? 6 : 4.5, { c: p.k ? 'p2' : 'p1' });
    const top = Math.max(100, ...s.hist) * 1.1, Y = (q: number) => 95 - (q / top) * 28; g.text(4, 61.5, 'Espera del juego en la cola', { al: 'left', b: true, c: 'ink-2' }); g.line(4, 95, 96, 95, 'line', 1);
    if (top > 60) { g.line(4, Y(50), 96, Y(50), 'ink-2', 1, [4, 4]); g.text(96, Y(50) - 2.6, '50 ms: se empieza a notar', { al: 'right', size: 12, c: 'ink-2' }); } if (s.hist.length > 1) g.poly(s.hist.map((q, i) => [4 + (92 * i) / 170, Y(q)]), 'p2', 2.5);
  },
});
const wait = (s: Cola, v: { sqm: boolean }) => (v.sqm ? s.gq.length + 1 : s.q.length) * MS;
