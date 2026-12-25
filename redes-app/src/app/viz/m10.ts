import { Tone, clamp, ease, lerp, nf, viz } from './viz';

export const V6 = '20010db800aa00010000000000000042';
/** Escribe un prefijo con sus grupos completos. */
export const prefijo = (d: number) => { const h = V6.slice(0, d).padEnd(Math.ceil(d / 4) * 4, '0'); return (h.match(/.{4}/g) ?? []).join(':') + (d < 32 ? (d > 28 ? '' : '::') : '') + '/' + d * 4; };
const cant = (bits: number) => bits === 0 ? '1' : bits <= 32 ? nf(2 ** bits) : `2 elevado a ${bits}`;
const QUIEN: [number, string, string][] = [
  [1, 'El primer dígito.', 'Todo lo que hoy circula por Internet en IPv6 empieza con 2 o 3. Con el primer dígito ya quedaron afuera 15 de cada 16 direcciones.'], [7, 'Un registro regional.', 'Hay cinco en el mundo. Cada uno recibe bloques enormes y los reparte entre los proveedores de su región.'], [8, 'Un proveedor.', 'Un /32 es lo habitual para un proveedor mediano. Adentro caben tantas redes como direcciones tiene todo IPv4.'],
  [12, 'Una organización.', 'Un /48 permite 65 536 redes. A una casa suele tocarle un /56, con 256.'], [16, 'Una red.', 'Aquí termina la parte de red. Un /64 es una sola LAN, la de tu casa o la de una oficina.'], [32, 'Una interfaz.', 'Los últimos 16 dígitos eligen un equipo dentro de la red. Caben 18 trillones: nadie necesita contarlos.'],
];
export const ESCALERA = viz<{ d: number }>({
  alt: 'Una escalera de 32 peldaños con 16 opciones en cada uno. Cada dígito elegido reduce el espacio.', h: 540, hm: 450, cam: [-34, 26, 26], look: [0, -.4, 0],
  ctl: [{ k: 'range', id: 'd', label: 'Dígitos fijados', min: 1, max: 32, v: 8, fmt: n => `${n} de 32` }], init: () => ({ d: 1 }), tick(s, dt, v) { s.d += (v.d - s.d) * Math.min(1, dt * 5); },
  out: (_s, v) => [['Prefijo', prefijo(v.d)], ['Direcciones que quedan adentro', cant(128 - v.d * 4)], ['Quién decide este tramo', v.d <= 8 ? 'Registros' : v.d <= 12 ? 'Proveedor' : v.d <= 16 ? 'Tú, en tu red' : 'El propio equipo']],
  say: (_s, v) => { const q = QUIEN.find(x => v.d <= x[0])!; return `${q[1]} ${q[2]}`; },
  scene(k) {
    const g = k.grid(512, [.42, .3, .34]), Y = (l: number) => 5.2 - l * .33, Z = (l: number) => -5.6 + l * .36, X = (d: number) => (d - 7.5) * .5; const groups = [[0, 8, 'Proveedor', 'p1'], [8, 12, 'Organización', 'p2'], [12, 16, 'Red', 'p3'], [16, 32, 'Interfaz', 'p4']] as [number, number, string, Tone][];
    groups.forEach(([a, b, n, t]) => { k.tag(n, [5.3, Y((a + b - 1) / 2), Z((a + b - 1) / 2)], 0, t); }); const tip = k.tag('', [0, 0, 0], 0, 'p2'); k.floor(false);
    return s => {
      for (let l = 0; l < 32; l++) { const c = parseInt(V6[l], 16), on = clamp(s.d - l), t = groups.find(q => l < q[1])![3]; for (let d = 0; d < 16; d++) { const hit = d === c && on > .3; g.set(l * 16 + d, [X(d), Y(l) + (hit ? .16 * on : 0), Z(l)], hit ? [1.05, 1 + on * .9, 1.05] : [.9, on > .3 ? .35 : .55, .9], hit ? t : on > .3 ? 'line' : 'body'); } } g.done();
      const l = clamp(Math.round(s.d) - 1, 0, 31), c = parseInt(V6[l], 16); tip.at.position.set(X(c), Y(l) + .85, Z(l)); tip.set(V6.slice(Math.max(0, l - 3), l + 1));
    };
  },
});

const BOX: [string, string, Tone][] = [['fe80', '::', 'p3'], ['2001:db8:aa:1', '::', 'p2']], IID = 'a7c3:19ff:fe20:51d8';
export const SOLA = viz({
  alt: 'Un equipo se conecta, arma su dirección local, comprueba que sea única, pide el prefijo y arma la dirección global.', h: 440, hm: 440,
  steps: [
    { t: 'Se conecta', x: 'El equipo elige los últimos 64 bits por su cuenta, casi siempre al azar. No le preguntó nada a nadie.', d: 1.8 }, { t: 'Arma la dirección local', x: 'Les pone adelante fe80::, el prefijo que vale en cualquier enlace. Todavía es provisoria.', d: 2 },
    { t: '¿Alguien la usa?', x: 'Pregunta en la red si esa dirección ya tiene dueño. Es la detección de duplicados.', d: 2.4 }, { t: 'Silencio', x: 'Espera un segundo. Nadie contesta, y ese silencio es la buena noticia: la dirección es suya.', d: 2 },
    { t: '¿Hay un router?', x: 'Envía una solicitud a ff02::2, el grupo de todos los routers. Los demás equipos la ignoran.', d: 2 }, { t: 'El router anuncia', x: 'Contesta con el prefijo de la red. También dice que él es la salida.', d: 2.2 },
    { t: 'Arma la dirección global', x: 'Junta el prefijo anunciado con 64 bits propios y vuelve a comprobar que sea única. Ya puede salir a Internet, y ningún servidor llevó la cuenta.', d: 2.2 }, { t: 'Cambia de red', x: 'En otro lugar escucha otro prefijo y repite todo. Los sistemas actuales también cambian los bits propios, para que no puedan seguirte de red en red.', d: 2.6 },
  ],
  draw(g, _s, _v, e) {
    const m = g.w < 560, i = e.step, k = e.k, H: [number, number] = [18, 38], R: [number, number] = [82, 22], N: [number, number] = [82, 54], sw: [number, number] = [50, 38];
    for (const p of [H, R, N]) g.line(p[0], p[1], sw[0], sw[1], 'line', 2.5); g.dev('switch', ...sw, '', { size: 40 }); g.dev('router', ...R, i === 7 ? 'Otro router' : 'Router', { on: i === 4 || i === 5 }); g.dev('phone', ...N, 'Vecino', {}); g.dev('laptop', ...H, 'Tu equipo', { on: true });
    const fly = (from: [number, number], to: [number, number], u: number, s: string, t: Tone) => { const a = clamp(u * 2), b = clamp(u * 2 - 1); if (u <= 0 || u >= 1) return; const p = b > 0 ? [lerp(sw[0], to[0], b), lerp(sw[1], to[1], b)] : [lerp(from[0], sw[0], a), lerp(from[1], sw[1], a)]; g.tag(p[0], p[1] - 6, s, t); g.dot(p[0], p[1], 6, { c: t }); };
    if (i === 2) { fly(H, R, k * 1.2, '¿es de alguien?', 'p1'); fly(H, N, k * 1.2, '', 'p1'); } if (i === 3) { g.text(50, 12, `${(k * 1).toFixed(1)} s`, { mono: true, b: true, size: 22, c: k >= 1 ? 'ok' : 'ink-2' }); }
    if (i === 4) { fly(H, R, k * 1.2, '¿hay router?', 'p3'); fly(H, N, k * 1.2, '', 'p3'); if (k > .85) g.text(N[0], N[1] + 14, 'la ignora', { size: 12, c: 'ink-2' }); } if (i === 5 || i === 7) { const s = i === 7 ? '2001:db8:77:9::/64' : '2001:db8:aa:1::/64'; fly(R, H, k * 1.2, s, 'p2'); fly(R, N, k * 1.2, '', 'p2'); }
    const row = (y: number, kind: number, grow: number, state: string, tone: Tone, iid = IID) => { const [p, , t] = BOX[kind], pre = i === 7 && kind === 1 ? '2001:db8:77:9' : p, x = m ? 4 : 12, w = m ? 92 : 76, half = w / 2, a = ease(grow); g.text(x, y - 6.4, kind ? 'Dirección global' : 'Dirección local', { al: 'left', size: 13, c: 'ink-2' }); g.text(x + w, y - 6.4, state, { al: 'right', size: 13, b: true, c: tone }); g.rect(x + half, y - 4, half, 8, { c: 'p1', r: 5 }); g.text(x + half * 1.5, y + .2, iid, { mono: true, c: 'bg', b: true, size: m ? 12 : 15 }); if (a > 0) { g.rect(x - (1 - a) * 6, y - 4, half - .4, 8, { c: t, r: 5, a }); g.text(x + half / 2 - (1 - a) * 6, y + .2, pre + (kind ? '' : '::'), { mono: true, c: 'bg', b: true, size: m ? 12 : 15, a }); } };
    row(76, 0, i === 0 ? 0 : i === 1 ? k * 1.4 : 1, i < 1 ? 'faltan 64 bits' : i < 3 ? 'provisoria' : i === 3 && k < 1 ? 'comprobando' : 'confirmada', i > 3 || (i === 3 && k >= 1) ? 'ok' : 'ink-2'); if (i >= 5) row(93, 1, i === 5 ? 0 : i === 6 ? k * 1.4 : clamp(k * 3 - 1.6), i === 5 ? 'falta el prefijo' : k >= 1 ? 'confirmada' : 'comprobando', i > 5 && k >= 1 ? 'ok' : 'ink-2', i === 7 && k > .5 ? '51e:88b0:c2d:7f04' : '3d1b:7ae2:90c:44f6');
  },
});
