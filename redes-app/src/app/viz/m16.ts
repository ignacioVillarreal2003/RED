import { Tone, clamp, nf, viz } from './viz';

type P3 = [number, number, number];
const PASOS: [string, string, string, Tone][][] = [
  [['pc', 'res', '¿www.ejemplo.com?', 'p1']], [['res', 'raiz', '¿www.ejemplo.com?', 'p2'], ['raiz', 'res', 'pregunta a .com', 'p3']], [['res', 'tld', '¿www.ejemplo.com?', 'p2'], ['tld', 'res', 'pregunta a ejemplo.com', 'p3']], [['res', 'aut', '¿www.ejemplo.com?', 'p2'], ['aut', 'res', '203.0.113.80', 'ok']], [['res', 'pc', '203.0.113.80', 'ok']], [['pc', 'web', 'GET /', 'p1'], ['web', 'pc', 'la página', 'p4']], [['pc2', 'res', '¿www.ejemplo.com?', 'p1'], ['res', 'pc2', '203.0.113.80, de memoria', 'ok']],
];
export const ARBOL = viz({
  alt: 'Los servidores de nombres en tres niveles: raíz, .com y ejemplo.com. Un servidor recursivo pregunta de arriba hacia abajo.', h: 550, hm: 460, cam: [14, 20, 21], look: [0, 2.4, 0],
  steps: [
    { t: 'Una pregunta', x: 'La computadora pregunta a su servidor recursivo, casi siempre el del proveedor. No sabe nada más.', d: 2 }, { t: 'La raíz', x: 'El recursivo empieza por arriba. La raíz no conoce el sitio, pero sabe quién se ocupa de .com.', d: 3.4 }, { t: 'El dominio .com', x: 'Tampoco tiene la dirección. Sabe quién es el responsable de ejemplo.com.', d: 3.2 }, { t: 'El responsable', x: 'Este sí tiene la respuesta, porque la escribió el dueño del dominio.', d: 3 },
    { t: 'La respuesta', x: 'El recursivo la guarda en su memoria y la entrega. Todo esto tardó unas décimas de segundo.', d: 2 }, { t: 'Recién ahora, la página', x: 'El navegador ya tiene una dirección IP y puede conectarse. DNS terminó su trabajo.', d: 3 }, { t: 'El segundo en preguntar', x: 'Otro cliente pide lo mismo. El recursivo contesta de memoria, sin molestar a nadie, hasta que venza el plazo que fijó el dueño.', d: 3 },
  ],
  out: (_s, _v, e) => [['Preguntas de tu equipo', '1'], ['Preguntas del recursivo', String(Math.min(3, e.step))], ['En su memoria', e.step > 3 ? 'www.ejemplo.com' : e.step > 2 ? '.com y ejemplo.com' : e.step > 1 ? '.com' : 'vacía']],
  scene(k) {
    const P: Record<string, P3> = { pc: [-6, 0, 2], pc2: [-6, 0, -2.4], res: [-1.6, 0, 0], raiz: [2.4, 4.6, 0], tld: [4, 2.5, 0], aut: [5.6, .5, 0], web: [1.8, 0, 4.4] };
    ([['raiz', 'Raíz', 1.6, 'p3'], ['tld', '.com', 2, 'p3'], ['aut', 'ejemplo.com', 2.4, 'p3']] as [string, string, number, Tone][]).forEach(([i, , r, t]) => { const [x, y, z] = P[i]; k.cyl(r, .1, t, [x, y - .06, z], { a: .3 }); for (let j = -1; j < 2; j += 2) k.box([.4, .7, .5], 'body-2', [x + j * (r - .55), y + .35, z - .5]); });
    const D: Record<string, ReturnType<typeof k.dev>> = { pc: k.dev('laptop', P['pc'], 'Tu equipo', { s: 1.2 }), pc2: k.dev('phone', P['pc2'], 'Otro cliente', { s: 1.2 }), res: k.dev('server', P['res'], 'Recursivo'), raiz: k.dev('server', P['raiz'], 'Raíz', { s: .85 }), tld: k.dev('server', P['tld'], '.com', { s: .85 }), aut: k.dev('server', P['aut'], 'ejemplo.com', { s: .85 }), web: k.dev('server', P['web'], 'Sitio web') };
    k.path([[2.4, 4.5, 0], [4, 2.6, 0], [5.6, .6, 0]], 'p3', { r: .03, a: .6 }); const arc = (a: string, b: string) => { const p = P[a], q = P[b], m: P3 = [(p[0] + q[0]) / 2, Math.max(p[1], q[1]) + 1.7, (p[2] + q[2]) / 2]; return k.path([[p[0], p[1] + .9, p[2]], m, [q[0], q[1] + .9, q[2]]], 'line', { r: .03, bend: true, a: .7, flat: true }); };
    const paths = Object.fromEntries([...new Set(PASOS.flat().map(([a, b]) => [a, b].sort().join()))].map(s => [s, arc(...(s.split(',') as [string, string]))])), m = k.pkt('p1', .46), t = k.tag('', m, .6);
    return (_s, _v, e) => { const l = PASOS[e.step], q = Math.min(e.k * l.length, l.length - .001), i = Math.floor(q), [a, b, txt, tone] = l[i], key = [a, b].sort().join(), p = paths[key], u = clamp((q - i) * 1.25), fwd = key.startsWith(a + ','); Object.entries(paths).forEach(([n, x]) => { x.mesh.visible = n === key; }); p.tint(tone, .7); k.go(m, p, fwd ? u : 1 - u, 0); k.tint(m, tone, 1, .35); t.set(txt, tone); for (const n in D) D[n].tint(u > .98 ? (n === b ? tone : undefined) : n === a ? tone : undefined); };
  },
});

export interface Barra { name: string; at: number; conn: number; wait: number; data: number }
export interface Red { proto: string; rtt: number; n: number; kb: number; mbps: number }
/** Calcula cuándo llega cada archivo. Tiempos en milisegundos. El enlace es compartido: los datos salen de a uno. */
export function cascada(o: Red): Barra[] {
  const tx = (kb: number) => (kb * 8) / o.mbps, setup = o.proto === 'h3' ? o.rtt : 2 * o.rtt, out: Barra[] = [{ name: 'HTML', at: 0, conn: setup, wait: o.rtt, data: tx(40) }], html = setup + o.rtt + tx(40); let link = html; const conns = o.proto === 'h1' ? [html, ...Array(5).fill(-1)] : [html];
  for (let i = 0; i < o.n; i++) {
    let c = 0, conn = 0, at = html;
    if (o.proto === 'h1') { c = conns.findIndex(x => x < 0); if (i === 0) c = 0; if (c >= 0 && i > 0) conn = setup; else if (i > 0) { c = conns.indexOf(Math.min(...conns)); at = conns[c]; } }
    const first = at + conn + o.rtt, start = Math.max(first, link), end = start + tx(o.kb); link = end; if (o.proto === 'h1') conns[c] = end; out.push({ name: i % 3 === 0 ? 'imagen' : i % 3 === 1 ? 'estilos' : 'programa', at, conn, wait: start - at - conn, data: tx(o.kb) });
  } return out;
}
export const fin = (l: Barra[]) => Math.max(...l.map(b => b.at + b.conn + b.wait + b.data));
const red = (v: Red): Red => ({ proto: v.proto, rtt: v.rtt, n: v.n, kb: v.kb, mbps: v.mbps });
export const CASCADA = viz<{ t: number }>({
  alt: 'Gráfica en cascada de la carga de una página: cada fila es un archivo, con conexión, espera y descarga.', h: 520, hm: 500,
  ctl: [
    { k: 'pick', id: 'proto', label: 'Protocolo', opts: [['h1', 'HTTP/1.1, 6 conexiones'], ['h2', 'HTTP/2, una conexión'], ['h3', 'HTTP/3, sobre QUIC']], v: 'h1', reset: true }, { k: 'range', id: 'rtt', label: 'Ida y vuelta', min: 5, max: 300, step: 5, v: 100, fmt: n => `${n} ms`, reset: true }, { k: 'range', id: 'mbps', label: 'Velocidad', min: 5, max: 500, step: 5, v: 50, fmt: n => `${n} Mbps`, reset: true },
    { k: 'range', id: 'n', label: 'Archivos', min: 3, max: 40, v: 24, reset: true }, { k: 'range', id: 'kb', label: 'Tamaño de cada uno', min: 5, max: 200, step: 5, v: 30, fmt: n => `${n} kB`, reset: true },
  ],
  init: () => ({ t: 0 }), tick: (s, dt) => { s.t += dt; },
  out(_s, v) { const f = (p: string, x = {}) => nf(fin(cascada({ ...red(v), proto: p, ...x }))); return [['Página completa', `${f(v.proto)} ms`], ['Con el doble de velocidad', `${f(v.proto, { mbps: v.mbps * 2 })} ms`], ['Con la mitad de ida y vuelta', `${f(v.proto, { rtt: v.rtt / 2 })} ms`]]; },
  say(_s, v) { const a = fin(cascada(red(v))), b = fin(cascada({ ...red(v), mbps: v.mbps * 2 })), c = fin(cascada({ ...red(v), rtt: v.rtt / 2 })); return c < b ? `Aquí manda la distancia. Duplicar la velocidad ahorra ${nf(a - b)} ms; reducir la ida y vuelta a la mitad, ${nf(a - c)}. Por eso los sitios grandes ponen copias cerca de cada ciudad.` : `Aquí manda la velocidad: hay muchos datos y poca espera. Un plan más rápido sí se nota, y ahorraría ${nf(a - b)} ms.`; },
  draw(g, s, v) {
    const l = cascada(red(v)), end = fin(l), T = end * 1.04, now = ((s.t % 7.5) / 4.5) * end, m = g.w < 560, x0 = m ? 17 : 11, W = 97 - x0, X = (t: number) => x0 + (W * Math.min(t, now)) / T, rh = 84 / l.length;
    const st = [50, 100, 200, 500, 1000, 2000, 5000].find(q => T / q < (m ? 5 : 9)) ?? 10000; for (let t = 0; t < T; t += st) { const x = x0 + (W * t) / T; g.line(x, 3, x, 89, 'line', 1); g.text(x, 92.5, nf(t), { size: 12, c: 'ink-2', mono: true }); }
    l.forEach((b, i) => { const y = 3 + i * rh, h = rh * .7, a = b.at, c = a + b.conn, d = c + b.wait, e = d + b.data; if (rh > 2.9 || i % 2 === 0) g.text(x0 - 1.2, y + h / 2, b.name, { al: 'right', size: Math.min(13, Math.max(10, g.Y(rh) * .75)), c: 'ink-2' }); for (const [p, q, t, al] of [[a, c, 'p2', 1], [c, d, 'line', 1], [d, e, 'p1', 1]] as [number, number, Tone, number][]) if (now > p && q > p) g.rect(X(p), y, X(q) - X(p), h, { c: t, a: al, r: 2 }); });
    if (now < end) g.line(X(now), 3, X(now), 89, 'ink', 1.5); ([['Conectar', 'p2'], ['Esperar', 'line'], ['Descargar', 'p1']] as [string, Tone][]).forEach(([t, c], i) => { const x = x0 + i * (m ? 27 : 14); g.dot(x + 1, 97.5, 5, { c }); g.text(x + (m ? 4 : 2.5), 97.5, t, { al: 'left', size: 12, c: 'ink-2' }); });
  },
});
