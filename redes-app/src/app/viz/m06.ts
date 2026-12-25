import { Tone, clamp, nf, rnd, viz } from './viz';

type P3 = [number, number, number];
const is = (t: string) => (v: { tipo: string }) => v.tipo === t;
export const CABLES = viz<{ t: number }>({
  alt: 'Un cable en tres dimensiones, con sus capas retiradas de a una y la señal viajando por dentro.', h: 480, hm: 300, cam: [-28, 24, 15], look: [0, 1.1, 0],
  ctl: [{ k: 'pick', id: 'tipo', label: 'Cable', opts: [['utp', 'Par trenzado'], ['coax', 'Coaxial'], ['fibra', 'Fibra óptica']], v: 'utp', reset: true }, { k: 'range', id: 'pelar', label: 'Retirar capas', min: 0, max: 100, step: 5, v: 65, fmt: n => `${n} %` }],
  parts: [
    { id: 'u1', name: 'Cubierta', info: 'Plástico que agrupa y protege. No mejora la señal: solo evita el roce, la humedad y los tirones.', if: is('utp') },
    { id: 'u2', name: 'Cruz separadora', info: 'Mantiene alejados a los cuatro pares. Aparece en los cables de categoría 6 en adelante.', if: is('utp') },
    { id: 'u3', name: 'Pares trenzados', info: 'Los dos hilos llevan señales opuestas. Al trenzarlos, el ruido entra igual en ambos y se cancela al restarlos. Cada par gira con un paso distinto para no acoplarse con los demás.', if: is('utp') },
    { id: 'c1', name: 'Cubierta', info: 'Protección exterior, gruesa cuando el cable va a la intemperie.', if: is('coax') },
    { id: 'c2', name: 'Malla', info: 'Cierra el circuito y a la vez es un escudo: la interferencia se queda en ella y no llega al centro.', if: is('coax') },
    { id: 'c3', name: 'Aislante', info: 'Mantiene el centro a una distancia exacta de la malla. Si se aplasta, la señal rebota en ese punto.', if: is('coax') },
    { id: 'c4', name: 'Conductor', info: 'Un solo hilo de cobre, justo en el eje. De ahí viene el nombre: coaxial, con el mismo eje.', if: is('coax') },
    { id: 'f1', name: 'Cubierta', info: 'Amarilla en la monomodo y celeste o naranja en la multimodo. El color avisa antes de conectar.', if: is('fibra') },
    { id: 'f2', name: 'Fibras de aramida', info: 'El material de los chalecos antibalas. Aguantan el tirón, porque el vidrio no puede estirarse.', if: is('fibra') },
    { id: 'f3', name: 'Recubrimiento', info: 'Una capa de plástico que amortigua golpes y protege al vidrio de la humedad.', if: is('fibra') },
    { id: 'f4', name: 'Revestimiento', info: 'Vidrio un poco distinto al del núcleo. Esa diferencia hace que la luz rebote hacia adentro.', if: is('fibra') },
    { id: 'f5', name: 'Núcleo', info: 'Por aquí va la luz. En una monomodo mide unas 9 milésimas de milímetro: aquí está muy ampliado.', if: is('fibra') },
  ],
  init: () => ({ t: 0 }), tick: (s, dt) => { s.t += dt; },
  scene(k, _s, v) {
    const L = 11, y = 1.2, lay: { m: ReturnType<typeof k.cyl>; i: number }[] = [], tube = (r: number, tone: Tone, i: number, part: string, a = 1) => { const m = k.cyl(r, L, tone, [0, y, 0], { part, a }); m.rotation.z = Math.PI / 2; lay.push({ m, i }); return m; };
    const helix = (r: number, turns: number, ph: number, cy: number, cz: number, n = 200): P3[] => Array.from({ length: n }, (_, i) => { const u = i / (n - 1), a = u * turns * 6.283 + ph; return [-L / 2 + u * L, y + cy + r * Math.cos(a), cz + r * Math.sin(a)]; });
    const run: ((t: number) => void)[] = [];
    if (v.tipo === 'utp') {
      tube(1.02, 'body', 0, 'u1'); const x1 = k.box([L, .05, 1.7], 'body-2', [0, y, 0], { part: 'u2', r: .01 }), x2 = k.box([L, 1.7, .05], 'body-2', [0, y, 0], { part: 'u2', r: .01 }); lay.push({ m: x1, i: 1 }, { m: x2, i: 1 });
      (['p1', 'p2', 'p3', 'p4'] as const).forEach((c, i) => {
        const cy = i < 2 ? .42 : -.42, cz = i % 2 ? .42 : -.42, turns = 9 + i * 2.3, A = helix(.15, turns, 0, cy, cz), B = helix(.15, turns, Math.PI, cy, cz), pa = k.path(A, c, { r: .125, bend: true, seg: 260, part: 'u3' }), pb = k.path(B, 'body', { r: .125, bend: true, seg: 260, part: 'u3' });
        const a = [0, 1, 2].map(() => [k.ball(.19, 'bad', [0, 0, 0], { glow: 1, flat: true, a: .75 }), k.ball(.19, 'ink', [0, 0, 0], { glow: .6, flat: true, a: .6 })]); run.push(t => a.forEach(([p, q], j) => { const u = (t * .13 + j / 3 + i * .07) % 1; p.position.copy(pa.at(u)); q.position.copy(pb.at(u)); }));
      });
    } else if (v.tipo === 'coax') {
      tube(1, 'ink', 0, 'c1'); tube(.84, 'body-2', 1, 'c2'); tube(.72, 'body', 2, 'c3', .9); tube(.2, 'p2', 9, 'c4');
      for (let i = 0; i < 12; i++) { const p = k.path(helix(.85, i % 2 ? 7 : -7, (i * 6.283) / 12, 0, 0, 120), 'body', { r: .02, bend: true, seg: 160, part: 'c2', flat: true }); lay.push({ m: p.mesh, i: 1 }); }
      const w = [0, 1, 2, 3].map(() => k.ring(.36, .05, 'p1', [0, y, 0], { glow: .9, flat: true })); w.forEach(m => { m.rotation.set(0, Math.PI / 2, 0); }); run.push(t => w.forEach((m, j) => { m.position.x = -L / 2 + ((t * .16 + j / 4) % 1) * L; }));
    } else {
      tube(1, 'p2', 0, 'f1'); for (let i = 0; i < 26; i++) { const p = k.path(helix(.84 + (i % 3) * .035, .7, (i * 6.283) / 26, 0, 0, 30), 'p4', { r: .035, bend: true, seg: 40, part: 'f2', flat: true }); lay.push({ m: p.mesh, i: 1 }); }
      tube(.72, 'body', 2, 'f3'); tube(.55, 'p1', 3, 'f4', .25); tube(.26, 'p1', 9, 'f5', .3);
      for (const [n, tone] of [[7, 'bad'], [11, 'p2']] as const) { const z: P3[] = Array.from({ length: n + 1 }, (_, i) => [-L / 2 + (i / n) * L, y + (i % 2 ? .24 : -.24) * (i === 0 || i === n ? 0 : 1), 0]), p = k.path(z, tone, { r: .022, a: .8, flat: true }), d = [0, 1, 2].map(() => k.ball(.09, tone, [0, 0, 0], { glow: 1.2, flat: true })); run.push(t => d.forEach((m, j) => m.position.copy(p.at((t * .22 + j / 3) % 1)))); }
    }
    return (s, vv) => {
      const q = (vv.pelar / 100) * 4.2;
      for (const { m, i } of lay) { const cut = i === 9 ? 0 : clamp((q - i * .72) * .3, 0, .86), len = L * (1 - cut); const cylinder = m.rotation.z !== 0; if (cylinder) m.scale.y = 1 - cut; else m.scale.x = 1 - cut; m.position.x = -(L - len) / 2; m.visible = cut < .855; }
      run.forEach(f => f(s.t));
    };
  },
});

export interface Tdr { d: number; kind: string; t: number; go: boolean; hide: boolean; best: number }
/** Fracción del pulso que rebota al cambiar la impedancia. */
export const rebote = (z: number, z0 = 100) => (z - z0) / (z + z0);
const Z: Record<string, number> = { abierto: 1e9, corto: 0, empalme: 160, bien: 100 };
const VEL = .2; // metros por nanosegundo, dos tercios de la luz
export const echo = (s: { d: number; kind: string }, ns: number) => {
  const p = (c: number) => Math.exp(-(((ns - c) / 16) ** 2)), g = rebote(Z[s.kind]), at = (2 * s.d) / VEL; let y = p(40) + g * p(40 + at) * Math.exp(-s.d / 160);
  if (s.kind === 'empalme') y += rebote(1e9) * p(40 + 200 / VEL) * .5; return y;
};
const KINDS = ['abierto', 'corto', 'empalme'];
export const ECO = viz<Tdr>({
  alt: 'Un cable de 100 metros, un pulso que viaja y rebota, y la gráfica del eco que recibe el instrumento.', h: 430, hm: 400,
  ctl: [
    { k: 'pick', id: 'kind', label: 'Qué tiene el cable', opts: [['abierto', 'Un corte'], ['corto', 'Dos hilos en corto'], ['empalme', 'Un empalme malo'], ['bien', 'Nada, y bien terminado']], v: 'abierto' },
    { k: 'range', id: 'd', label: 'Lugar de la falla', min: 5, max: 95, v: 60, fmt: n => `${n} m`, if: v => v.kind !== 'bien' }, { k: 'range', id: 'cur', label: 'Cursor de tiempo', min: 40, max: 1100, step: 5, v: 200, fmt: n => `${n - 40} ns` },
    { k: 'do', id: 'send', label: 'Enviar un pulso', run: s => { s.t = 0; s.go = true; } }, { k: 'do', id: 'sorpresa', label: 'Falla sorpresa', run: s => { s.d = Math.round(rnd(8, 92)); s.kind = KINDS[Math.floor(Math.random() * 3)]; s.hide = true; s.t = 0; s.go = true; } }, { k: 'do', id: 'ver', label: 'Volver a mis valores', run: s => { s.hide = false; s.t = 0; s.go = true; } },
  ],
  init: () => ({ d: 60, kind: 'abierto', t: 0, go: true, hide: false, best: 0 }),
  tick(s, dt, v) { if (!s.hide) { if (s.d !== v.d || s.kind !== v.kind) s.t = 0; s.d = v.d; s.kind = v.kind; } s.t += dt * 260; if (s.t > 1500) s.t = 0; },
  out: (_s, v) => [['Tiempo marcado', `${v.cur - 40} ns`], ['Distancia calculada', `${nf(((v.cur - 40) * VEL) / 2, 1)} m`]],
  say(s, v) {
    const d = ((v.cur - 40) * VEL) / 2, hit = s.kind !== 'bien' && Math.abs(d - s.d) < 2;
    if (hit) return `La encontraste: ${s.kind === 'abierto' ? 'un corte' : s.kind === 'corto' ? 'un cortocircuito' : 'un empalme'} a ${s.d} metros. El pulso fue y volvió, así que la distancia es la mitad del recorrido.`;
    if (s.hide) return 'Hay una falla en algún lugar del cable. Lleva el cursor hasta el centro del eco y lee la distancia. ¿Rebota hacia arriba o hacia abajo?';
    return ({ abierto: 'En un corte, el pulso no tiene adónde ir y vuelve con el mismo signo.', corto: 'En un cortocircuito, el pulso vuelve invertido. Con mirar hacia dónde apunta el eco ya se sabe qué ocurrió.', empalme: 'Un empalme flojo devuelve una parte pequeña. El resto sigue y rebota al final del cable, 100 metros más allá.', bien: 'Cuando el final absorbe toda la señal, no hay eco. Es lo que hacen los terminadores y los circuitos de una tarjeta de red.' } as Record<string, string>)[s.kind];
  },
  draw(g, s, v) {
    const x0 = 6, W = 88, y = 17, pos = (m: number) => x0 + (W * m) / 100, m1 = ((s.t - 40) * VEL), back = m1 > s.d && s.kind !== 'bien', r = rebote(Z[s.kind]);
    g.rect(x0, y - 2.4, W, 4.8, { c: 'bg', line: 'line', r: 8 }); for (let m = 0; m <= 100; m += g.w < 560 ? 25 : 10) g.text(pos(m), y + 8, `${m} m`, { size: 12, c: 'ink-2' });
    if (!s.hide && s.kind !== 'bien') { g.line(pos(s.d), y - 5, pos(s.d), y + 5, 'bad', 4); g.tag(pos(s.d), y - 9.5, s.kind === 'empalme' ? 'empalme' : s.kind, 'bad'); }
    if (s.hide) g.rect(pos(4), y - 2.2, W * .92, 4.4, { c: 'line', a: .8, r: 6 });
    if (m1 > 0 && !s.hide) { const lim = s.kind === 'bien' || s.kind === 'empalme' ? 100 : s.d; if (m1 < lim) g.dot(pos(m1), y, 9, { c: 'acc' }); if (back && 2 * s.d - m1 > 0) g.dot(pos(2 * s.d - m1), y, 3 + 6 * Math.abs(r), { c: r < 0 ? 'p3' : 'acc' }); if (s.kind === 'empalme' && m1 > 100 && 200 - m1 > 0) g.dot(pos(200 - m1), y, 6, { c: 'acc' }); }
    const T = 1160, X = (n: number) => x0 + (W * n) / T, Y = (q: number) => 66 - q * 21; g.text(x0, 37, 'Lo que mide el instrumento', { al: 'left', b: true, c: 'ink-2' }); g.line(x0, 66, x0 + W, 66, 'line', 1);
    for (let n = 0; n <= 1000; n += g.w < 560 ? 500 : 200) g.text(X(n + 40), 94, `${n} ns`, { size: 12, c: 'ink-2' });
    const p: [number, number][] = []; for (let n = 0; n <= Math.min(T, s.t); n += 4) p.push([X(n), Y(echo(s, n))]); g.poly(p, 'acc', 2.5); g.line(X(v.cur), 40, X(v.cur), 90, 'p1', 2, [6, 4]); g.tag(X(v.cur), 88, `${nf(((v.cur - 40) * VEL) / 2, 1)} m`, 'p1');
  },
});
