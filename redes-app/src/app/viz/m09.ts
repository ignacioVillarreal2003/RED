import { ip4, morton, nf, viz } from './viz';

const BASE = 0xc0a80100, HUES = ['p1', 'p3', 'p4', 'body-2'] as const;
/** Bloque al que pertenece una dirección. */
export const bloque = (a: number, p: number) => { const size = 2 ** (32 - p), net = a - (a % size); return { size, net, last: net + size - 1, hosts: p >= 31 ? size : size - 2 }; };
export const CIUDAD = viz<{ h: Float32Array }>({
  alt: 'Las 256 direcciones de una red como 256 bloques, agrupados en subredes según el prefijo.', h: 520, hm: 430, cam: [35, 46, 25], look: [0, 0, 0],
  ctl: [{ k: 'range', id: 'p', label: 'Prefijo', min: 24, max: 30, v: 26, fmt: n => `/${n}` }, { k: 'range', id: 'a', label: 'Dirección elegida', min: 0, max: 255, v: 77, fmt: n => `192.168.1.${n}` }],
  init: () => ({ h: new Float32Array(256).fill(.2) }), tick: () => { /* la altura se suaviza al dibujar */ },
  out(_s, v) { const b = bloque(BASE + v.a, v.p); return [['Subred', `${ip4(b.net)}/${v.p}`], ['Difusión', ip4(b.last)], ['Equipos posibles', nf(b.hosts)], ['Subredes en total', nf(256 / b.size)], ['Máscara', ip4(2 ** 32 - b.size)]]; },
  say(_s, v) { const b = bloque(BASE + v.a, v.p), n = v.a; return n === b.net % 256 ? `Elegiste la primera del bloque. Es el nombre de la subred, y ningún equipo puede usarla.` : n === b.last % 256 ? 'Elegiste la última del bloque. Es la de difusión: lo que se envía ahí llega a todos los de la subred.' : `Cada paso del prefijo corta todos los bloques por la mitad. El bloque de tu dirección tiene ${b.size}, menos las dos puntas oscuras: quedan ${b.hosts} para equipos.`; },
  scene(k) {
    k.box([13.4, .1, 13.4], 'soft', [0, -.06, 0], { r: .02 }); const g = k.grid(256, [.72, 1, .72]), mark = k.cone(.28, .55, 'p2', [0, 2, 0], { glow: .4 }); mark.rotation.x = Math.PI; const t = k.tag('', mark, .7), names = Array.from({ length: 16 }, () => k.tag('', [0, 0, 0], 0));
    return (s, v) => {
      const sel = bloque(v.a, v.p), G = Math.min(.5, .06 * (v.p - 23) + .1), pos = (i: number): [number, number] => { const [x, y] = morton(i), bits = 32 - v.p, bw = 1 << Math.ceil(bits / 2), bh = 1 << Math.floor(bits / 2), f = (q: number, w: number) => (q - 7.5) * .76 + (Math.floor(q / w) - (16 / w - 1) / 2) * (w < 16 ? Math.min(G, .8 / (16 / w)) * (w > 2 ? 1 : 1) : 0); return [f(x, bw), f(y, bh)]; };
      for (let i = 0; i < 256; i++) { const b = bloque(i, v.p), mine = b.net === sel.net, edge = i === b.net || i === b.last, to = (mine ? 1.15 : .3) + (edge ? .18 : 0) + (i === v.a ? .5 : 0); s.h[i] += (to - s.h[i]) * .16; const [x, z] = pos(i); g.set(i, [x, s.h[i] / 2, z], [1, s.h[i], 1], i === v.a ? 'p2' : edge ? 'ink' : mine ? 'acc' : HUES[(b.net / b.size) % 2 ? 1 : 3]); }
      g.done(); const [x, z] = pos(v.a); mark.position.set(x, s.h[v.a] + .5, z); t.set(`.${v.a}`, 'p2');
      const c = 256 / sel.size; names.forEach((n, i) => { const on = i < c && c <= 16; n.show(on); if (on) { const a = pos(i * sel.size), b = pos((i + 1) * sel.size - 1), h = i * sel.size === sel.net ? 1.75 : .8; n.at.position.set((a[0] + b[0]) / 2, h, (a[1] + b[1]) / 2); n.set(c > 8 && k.w < 560 ? '' : `.${i * sel.size}`); } });
    };
  },
});

export interface Lote { id: string; need: number; size: number; at: number; ok: boolean }
/** Reparte 256 direcciones. Cada bloque es una potencia de dos y empieza en un múltiplo de su tamaño. */
export function repartir(needs: [string, number][], sort: boolean): Lote[] {
  let cur = 0; const l = sort ? [...needs].sort((a, b) => b[1] - a[1]) : needs;
  return l.map(([id, need]) => { const size = 2 ** Math.ceil(Math.log2(need + 2)), at = Math.ceil(cur / size) * size, ok = at + size <= 256; if (ok) cur = at + size; return { id, need, size, at, ok }; });
}
const NEEDS = [['Cámaras', 'a'], ['Ventas', 'b'], ['Depósito', 'c'], ['Oficina', 'd']] as const, TT = ['p4', 'p2', 'p3', 'p1'] as const;
const plan = (v: Record<string, number | string>) => repartir(NEEDS.map(([n, i]) => [n, v[i] as number]), v['how'] === 'orden');
export const ROMPECABEZAS = viz<{ t: number }>({
  alt: 'Un tablero de 256 direcciones donde se ubican cuatro áreas con bloques de distinto tamaño.', h: 500, hm: 520,
  ctl: [
    { k: 'range', id: 'a', label: 'Cámaras', min: 1, max: 120, v: 5, fmt: n => `${n} equipos` }, { k: 'range', id: 'b', label: 'Ventas', min: 1, max: 120, v: 50, fmt: n => `${n} equipos` }, { k: 'range', id: 'c', label: 'Depósito', min: 1, max: 120, v: 12, fmt: n => `${n} equipos` }, { k: 'range', id: 'd', label: 'Oficina', min: 1, max: 120, v: 100, fmt: n => `${n} equipos` },
    { k: 'pick', id: 'how', label: 'Orden de reparto', opts: [['lista', 'Como están en la lista'], ['orden', 'De mayor a menor']], v: 'lista' },
  ],
  init: () => ({ t: 0 }), tick: (s, dt) => { s.t += dt; },
  out(_s, v) { const l = plan(v), ok = l.filter(x => x.ok), used = ok.reduce((a, x) => a + x.need, 0), taken = ok.reduce((a, x) => a + x.size, 0); return [['Áreas ubicadas', `${ok.length} de 4`], ['Direcciones reservadas', `${taken} de 256`], ['Con equipo', nf(used)], ['Sin usar dentro de los bloques', nf(taken - used)]]; },
  say(_s, v) { const bad = plan(v).filter(x => !x.ok), sum = plan(v).reduce((a, x) => a + x.size, 0); return bad.length ? sum > 256 ? `Los bloques suman ${sum} direcciones. No caben en ningún orden: hace falta una red más grande.` : `${bad.map(x => x.id).join(' y ')} no entra, aunque hay lugar de sobra. Los bloques chicos quedaron al principio y rompieron el espacio grande. Cambia el orden de reparto.` : v.how === 'orden' ? 'De mayor a menor, cada bloque cae justo donde termina el anterior. No quedan huecos en el medio, y lo libre queda junto al final.' : 'Esta vez entró todo. Prueba con áreas más grandes: el orden de la lista empieza a importar.'; },
  draw(g, _s, v) {
    const m = g.w < 560, l = plan(v), z = Math.min(m ? 84 : 50, (96 * g.h) / g.w * (m ? .62 : 1)), cw = z / 16, ch = (g.X(cw) / g.h) * 100, x0 = m ? (100 - z) / 2 : 3, y0 = 2;
    for (let i = 0; i < 256; i++) { const [x, y] = morton(i), b = l.findIndex(q => q.ok && i >= q.at && i < q.at + q.size), q = l[b], tone = q ? TT[NEEDS.findIndex(n => n[0] === q.id)] : 'line', edge = q && (i === q.at || i === q.at + q.size - 1), used = q && i - q.at <= q.need; g.rect(x0 + x * cw + cw * .06, y0 + y * ch + ch * .06, cw * .88, ch * .88, { c: edge ? 'ink' : tone, a: q ? (edge || used ? 1 : .28) : .45, r: 3 }); }
    const lx = m ? 4 : x0 + z + 5, ly = m ? y0 + 16 * ch + 6 : 8, step = m ? 7 : 17;
    l.forEach((q, i) => { const y = ly + i * step, c = TT[NEEDS.findIndex(n => n[0] === q.id)]; g.dot(lx + 1, y, 6, { c }); g.text(lx + (m ? 4 : 3.4), y, q.id, { al: 'left', b: true, size: 15 }); const pre = 32 - Math.log2(q.size), txt = q.ok ? `192.168.1.${q.at}/${pre}` : `/${pre}: no entra`; if (m) g.text(96, y, txt, { al: 'right', mono: true, c: q.ok ? 'ink-2' : 'bad', size: 13 }); else { g.text(lx + 3.4, y + 5.4, txt, { al: 'left', mono: true, c: q.ok ? 'ink-2' : 'bad' }); g.text(lx + 3.4, y + 10, `${q.need} equipos en un bloque de ${q.size}`, { al: 'left', c: 'ink-2', size: 13 }); } });
    if (!m) { g.dot(lx + 1, 80, 5, { c: 'ink' }); g.text(lx + 3.4, 80, 'red y difusión', { al: 'left', c: 'ink-2', size: 13 }); g.dot(lx + 1, 86, 5, { c: 'acc', a: .28 }); g.text(lx + 3.4, 86, 'reservada, sin equipo', { al: 'left', c: 'ink-2', size: 13 }); g.dot(lx + 1, 92, 5, { c: 'line' }); g.text(lx + 3.4, 92, 'libre', { al: 'left', c: 'ink-2', size: 13 }); }
  },
});
