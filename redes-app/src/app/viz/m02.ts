import { clamp, nf, rnd, viz } from './viz';

interface DC { temp: number; bat: number; out: number; t: number }
export const energy = (s: DC, v: { red: boolean; gen: boolean }) => (v.red ? 'red' : v.gen && s.out > 20 ? 'generador' : s.bat > 0 ? 'baterías' : 'nada');
export const CENTRO = viz<DC>({
  alt: 'Sala de un centro de datos: dos filas de racks, baterías, generador, refrigeración y dos entradas de fibra.', h: 520, hm: 430, cam: [32, 34, 17], look: [0, .8, 0],
  ctl: [
    { k: 'flag', id: 'red', label: 'Red eléctrica', v: true }, { k: 'flag', id: 'gen', label: 'Generador disponible', v: true }, { k: 'flag', id: 'frio', label: 'Refrigeración', v: true },
    { k: 'flag', id: 'fa', label: 'Fibra del proveedor A', v: true }, { k: 'flag', id: 'fb', label: 'Fibra del proveedor B', v: true },
  ],
  parts: [
    { id: 'rack', name: 'Rack', info: 'Un armario de medida estándar. Los servidores entran como cajones y se reemplazan sin apagar a los vecinos.' },
    { id: 'tor', name: 'Switch del rack', info: 'Está arriba de cada rack y reúne sus cables. Cada uno se conecta a los dos switches centrales, por si uno falla.' },
    { id: 'core', name: 'Switches centrales', info: 'Unen todos los racks entre sí y con el exterior. Hay dos, y cualquiera puede con todo.' },
    { id: 'ups', name: 'Baterías (UPS)', info: 'Sostienen todo durante unos minutos. No están para trabajar horas: cubren el hueco hasta que arranca el generador.' },
    { id: 'gen', name: 'Generador', info: 'Tarda unos segundos en arrancar y estabilizarse. Después puede seguir mientras haya combustible.' },
    { id: 'frio', name: 'Refrigeración', info: 'Casi toda la energía que entra sale convertida en calor. Sin frío, los equipos se apagan solos para no dañarse.' },
    { id: 'fibra', name: 'Entradas de fibra', info: 'Dos proveedores que entran por lados opuestos del edificio. Una pala no puede cortar las dos.' },
  ],
  init: () => ({ temp: 22, bat: 300, out: 0, t: 0 }),
  // Un segundo de animación equivale a diez de la sala.
  tick(s, dt, v) {
    const d = dt * 10, p = energy(s, v), on = p !== 'nada' && s.temp < 45; s.t += dt; s.out = v.red ? 0 : s.out + d;
    s.bat = clamp(s.bat + (p === 'baterías' ? -d : p === 'nada' ? 0 : d * 2), 0, 300);
    s.temp = clamp(s.temp + (v.frio && p !== 'nada' && p !== 'baterías' ? (22 - s.temp) * d * .03 : on ? d * .072 : -d * .02), 22, 46);
  },
  out(s, v) { const p = energy(s, v), up = p !== 'nada' && s.temp < 45, net = v.fa || v.fb; return [['Servicio', up && net ? 'En línea' : up ? 'Encendido, sin conexión' : 'Apagado'], ['Energía', p], ['Baterías', `${nf(s.bat / 60, 1)} min`], ['Temperatura', `${nf(s.temp)} °C`]]; },
  say(s, v) {
    const p = energy(s, v);
    if (p === 'nada') return 'Sin red, sin generador y sin baterías. Se apagó todo, y también lo que estaba sano. Restablece alguna fuente.';
    if (s.temp >= 45) return 'Los servidores se apagaron por calor, aunque tienen energía. Restablece la refrigeración y espera a que baje.';
    if (!v.fa && !v.fb) return 'Todo funciona aquí adentro, pero nadie puede llegar. Para el usuario es lo mismo que estar apagado.';
    if (p === 'baterías') return v.gen ? 'Se cortó la luz. Las baterías cubren el hueco mientras el generador arranca.' : 'Se cortó la luz y no hay generador. Las baterías duran cinco minutos. La refrigeración no funciona con ellas.';
    if (p === 'generador') return 'El generador ya tomó la carga y recarga las baterías. Los usuarios no notaron nada.';
    if (!v.frio) return 'Hay energía, pero el calor no tiene por dónde salir. Mira la temperatura.';
    return v.fa && v.fb ? 'Todo en orden. Apaga una cosa, y después dos: el diseño soporta una falla de cada tipo.' : 'Un proveedor cayó y el tráfico sale por el otro. Queda una sola fibra: ahora sí hay un punto único de falla.';
  },
  scene(k) {
    k.box([13, .1, 8], 'soft', [0, -.05, 0], { r: .02 }).castShadow = false;
    const slots = k.grid(8 * 9, [.82, .13, .04]), leds = k.grid(8 * 9, [.05, .05, .04]), racks: [number, number][] = [], tors: ReturnType<typeof k.box>[] = [];
    for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const x = -2.6 + i * 1.12, z = r ? 1.4 : -1.4; racks.push([x, z]); k.box([1, 2.3, 1], 'body', [x, 1.15, z], { part: 'rack', r: .04 }); tors.push(k.box([.86, .16, .05], 'p1', [x, 2.12, z + .5], { part: 'tor', r: .01, glow: .2 })); }
    const cA = k.box([.9, .4, .9], 'p1', [2.6, 1.9, -1], { part: 'core' }), cB = k.box([.9, .4, .9], 'p1', [2.6, 1.9, 1], { part: 'core' }); k.box([.12, 1.7, .12], 'body-2', [2.6, .85, -1]); k.box([.12, 1.7, .12], 'body-2', [2.6, .85, 1]);
    const lines = racks.flatMap(([x, z]) => [-1, 1].map(cz => k.path([[x, 2.35, z], [x, 2.75, z * .5], [2.6, 2.75, cz], [2.6, 2.1, cz]], 'p1', { r: .018, a: .55, flat: true })));
    const ups = k.box([1.2, 1.2, 1], 'p3', [-5, .6, -1.6], { part: 'ups' }), gen = k.box([1.6, 1, 1.1], 'p4', [-5, .5, 1.6], { part: 'gen' }); k.cyl(.12, .7, 'body-2', [-5.4, 1.3, 1.6]);
    const fans = [-1.5, 1.5].map(z => { const b = k.box([.7, 1.7, 1.6], 'body', [5.4, .85, z * 1.5], { part: 'frio' }); void b; const q = k.group([5.02, .95, z * 1.5]); for (let i = 0; i < 4; i++) { const w = k.box([.04, 1, .16], 'p1', [0, 0, 0], { to: q, r: .01 }); w.rotation.x = (i * Math.PI) / 4; } return q; });
    const fa = k.path([[2.6, 2.1, -1.2], [2.6, 2.3, -3], [2.6, .1, -3.6], [2.6, .1, -6]], 'p2', { r: .05, part: 'fibra' }), fb = k.path([[2.6, 2.1, 1.2], [2.6, 2.3, 3], [2.6, .1, 3.6], [2.6, .1, 6]], 'p2', { r: .05, part: 'fibra' });
    k.tag('Baterías', ups, 1); k.tag('Generador', gen, .95); k.tag('Frío', [5.4, 2, 0], 0); k.tag('Fibra A', [2.6, .5, -4.6], 0); k.tag('Fibra B', [2.6, .5, 4.6], 0);
    const pk = Array.from({ length: 10 }, () => k.pkt('p2', .2)), req = Array.from({ length: 12 }, () => k.pkt('p1', .13));
    return (s, v, e) => {
      const p = energy(s, v), up = p !== 'nada' && s.temp < 45, net = v.fa || v.fb;
      racks.forEach(([x, z], r) => { for (let j = 0; j < 9; j++) { const i = r * 9 + j, y = .25 + j * .2; slots.set(i, [x, y, z + .5], [1, 1, 1], s.temp > 34 && up ? 'p2' : 'body-2'); const blink = Math.sin(s.t * (3 + (i % 5)) + i * 7) > -.2; leds.set(i, [x + .33, y, z + .53], [1, 1, 1], !up ? 'ink-2' : !net ? 'p2' : blink ? 'ok' : 'body-2'); } }); slots.done(); leds.done();
      tors.forEach(t => k.tint(t, up ? 'p1' : 'body-2', 1, up ? .2 : 0)); for (const c of [cA, cB]) k.tint(c, up ? 'p1' : 'body-2'); lines.forEach(l => l.tint(up ? 'p1' : 'line', .5));
      k.tint(ups, p === 'baterías' ? 'p2' : s.bat < 1 ? 'bad' : 'p3', 1, p === 'baterías' ? .4 : 0); k.tint(gen, !v.gen ? 'bad' : p === 'generador' ? 'p2' : 'p4', 1, p === 'generador' ? .4 : 0);
      fa.tint(v.fa ? 'p2' : 'bad', v.fa ? 1 : .3); fb.tint(v.fb ? 'p2' : 'bad', v.fb ? 1 : .3);
      if (v.frio && p !== 'nada' && p !== 'baterías') fans.forEach(f => { f.rotation.x = s.t * 6; });
      pk.forEach((m, i) => { const line = i % 2 ? (v.fb ? fb : fa) : v.fa ? fa : fb, u = (s.t * .5 + i / 10) % 1; k.go(m, line, up && net ? (i % 4 < 2 ? 1 - u : u) : -1, 0); });
      req.forEach((m, i) => k.go(m, lines[(i * 5 + Math.floor(s.t * .6 + i / 12)) % 16], up && net ? (i % 2 ? 1 : 0) + (i % 2 ? -1 : 1) * ((s.t * .6 + i / 12) % 1) : -1, 0)); void e;
    };
  },
});

interface Home { on: boolean; x: number; y: number }
interface Pico { h: Home[]; hist: number[]; acc: number; t: number }
/** Proporción de casas descargando a cada hora: baja de madrugada y sube a la noche. */
export const busy = (h: number) => .06 + .5 * Math.exp(-(((h - 21) / 2.6) ** 2)) + .16 * Math.exp(-(((h - 14) / 4) ** 2)) + (h < 3 ? .5 * Math.exp(-(((h + 3) / 2.6) ** 2)) : 0);
export const share = (active: number, plan: number, cap: number) => (active ? Math.min(plan, cap / active) : plan);
export const PICO = viz<Pico>({
  alt: 'Un barrio conectado a un mismo nodo del proveedor. Las casas activas se reparten la capacidad.', h: 470, hm: 470,
  ctl: [
    { k: 'range', id: 'hora', label: 'Hora del día', min: 0, max: 23, v: 21, fmt: n => `${n}:00` }, { k: 'range', id: 'plan', label: 'Velocidad contratada', min: 50, max: 1000, step: 50, v: 300, fmt: n => `${n} Mbps` },
    { k: 'pick', id: 'cap', label: 'Capacidad del nodo', opts: [['1000', 'Cable, 1000 Mbps'], ['2500', 'Fibra GPON, 2500 Mbps'], ['10000', 'Fibra XGS-PON, 10 000 Mbps']], v: '1000' },
    { k: 'pick', id: 'n', label: 'Casas en el nodo', opts: [['16', '16'], ['32', '32'], ['48', '48']], v: '32', reset: true },
  ],
  init: v => { const n = +v.n, c = 8; return { h: Array.from({ length: n }, (_, i) => ({ on: Math.random() < busy(v.hora), x: i % c, y: Math.floor(i / c) })), hist: [], acc: 0, t: 0 }; },
  tick(s, dt, v) { const p = busy(v.hora); s.t += dt; for (const h of s.h) if (Math.random() < dt * 1.2) h.on = Math.random() < p; s.acc += dt; if (s.acc > .15) { s.acc = 0; s.hist.push(share(s.h.filter(x => x.on).length, v.plan, +v.cap)); if (s.hist.length > 160) s.hist.shift(); } },
  out(s, v) { const a = s.h.filter(x => x.on).length, r = share(a, v.plan, +v.cap); return [['Casas descargando', `${a} de ${s.h.length}`], ['Velocidad de cada una', `${nf(r)} Mbps`], ['Uso del nodo', `${nf(Math.min(100, (100 * a * v.plan) / +v.cap))} %`], ['Vendido / disponible', `${nf((s.h.length * v.plan) / +v.cap, 1)} a 1`]]; },
  say(s, v) { const a = s.h.filter(x => x.on).length, r = share(a, v.plan, +v.cap); return r < v.plan * .98 ? `Las ${a} casas activas piden más de lo que el nodo puede dar. A cada una le toca ${nf(r)} de los ${v.plan} Mbps que paga. Contratar un plan mayor no cambiaría nada a esta hora.` : 'Alcanza para todos. El proveedor vende más de lo que tiene porque casi nunca descargan todos a la vez.'; },
  draw(g, s, v) {
    const rows = s.h.length / 8, a = s.h.filter(x => x.on).length, use = Math.min(1, (a * v.plan) / +v.cap), over = a * v.plan > +v.cap, z = g.w < 560 ? 28 : 40;
    g.dev('isp', 50, 8, '', { size: 44, on: true }); g.line(50, 13, 50, 20, over ? 'bad' : 'acc', 4 + use * 14); g.text(g.w < 560 ? 66 : 57, 16.5, `${nf(use * 100)} %`, { mono: true, b: true, c: over ? 'bad' : 'ink', al: 'left' });
    g.line(6, 20, 94, 20, over ? 'bad' : 'acc', 4 + use * 8);
    for (const h of s.h) {
      const x = 7 + h.x * 12.3, y = 28 + h.y * (rows > 4 ? 7.6 : 10.5); g.line(x, 20, x, y, 'line', 1, [], .6);
      if (h.on) { const u = (s.t * .9 + h.x * .13 + h.y * .37) % 1; g.dot(x, 20 + (y - 20) * u, 3.2, { c: 'acc' }); }
    }
    for (const h of s.h) g.dev('house', 7 + h.x * 12.3, 28 + h.y * (rows > 4 ? 7.6 : 10.5), '', { size: z, c: h.on ? 'acc' : undefined, a: h.on ? 1 : .55 });
    const m = s.hist.length, Y = (q: number) => 95 - (q / v.plan) * 19; g.text(4, 71.5, 'Velocidad por casa', { al: 'left', c: 'ink-2', b: true }); g.line(4, Y(v.plan), 96, Y(v.plan), 'ink-2', 1, [4, 4]); g.text(96, 71.5, `contratada: ${v.plan} Mbps`, { al: 'right', c: 'ink-2' }); g.line(4, 95, 96, 95, 'line', 1);
    if (m > 1) g.poly(s.hist.map((q, i) => [4 + (92 * i) / 160, Y(Math.min(q, v.plan))]), over ? 'bad' : 'acc', 2.5); void rnd;
  },
});
