import { type Mode, MODES, PRE, drops, need } from '../labs/forward-mode-lab';
import { clamp, nf, viz } from './viz';

/** Tiempos, en microsegundos a 1 Gbps. `q`: cuándo empieza a salir la trama por cada enlace; `end`: cuándo termina de llegar. */
export function cross(m: Mode, size: number, sw: number, bad: boolean) {
  const b = 8 / 1000, T = (PRE + size) * b, w = (PRE + need(m, size)) * b, stop = bad && drops(m, 'bit'), n = stop ? 1 : sw + 1;
  return { T, w, stop, q: Array.from({ length: n }, (_, i) => i * w), end: (n - 1) * w + T };
}
const RUN = 7, HOLD = 2;
const all = (v: { z: string; sw: number; bad: boolean }) => MODES.map(m => ({ ...m, ...cross(m.id, +v.z, v.sw, v.bad) }));
export const CRUCE = viz<{ t: number }>({
  alt: 'La misma trama cruza varios switches con tres métodos de reenvío. Con almacenamiento y reenvío llena cada enlace por completo antes de pasar al siguiente.', h: 440, hm: 520,
  ctl: [{ k: 'pick', id: 'z', label: 'Trama', opts: [['64', '64 bytes'], ['512', '512 bytes'], ['1518', '1518 bytes'], ['9018', '9018 bytes, gigante']], v: '1518', reset: true }, { k: 'range', id: 'sw', label: 'Switches en el camino', min: 1, max: 5, v: 3, reset: true }, { k: 'flag', id: 'bad', label: 'La trama tiene un bit cambiado en los datos', v: false, reset: true }, { k: 'do', id: 'again', label: 'Repetir', run: s => { s.t = 0; } }],
  init: () => ({ t: 0 }), tick(s, dt) { s.t += dt; if (s.t > RUN + HOLD) s.t = 0; },
  out(_s, v) { return all(v).map(m => [m.n, m.stop ? 'descartada en S1' : `${nf(m.end, 2)} µs`] as [string, string]); },
  say(s, v) {
    const a = all(v), sf = a.find(m => m.id === 'sf')!, ff = a.find(m => m.id === 'ff')!;
    if (s.t < RUN * .15) return 'Las tres tramas salen a la vez de PC1. Cada barra es un enlace, y se llena con lo que ya pasó por él.';
    if (v.bad) return 'Almacenar y reenviar descubre el error en S1 y la trama no ocupa ningún enlace más. Con los otros dos métodos recorre todo el camino, y la descarta SRV.';
    if (+v.z === 64) return 'Con la trama mínima, almacenar y libre de fragmentos hacen lo mismo: 64 bytes son toda la trama.';
    return `Almacenar y reenviar tarda ${nf(sf.end / ff.end, 1)} veces lo que avance rápido. La diferencia es de ${nf(sf.end - ff.end, 1)} millonésimas de segundo.`;
  },
  draw(g, s, v) {
    const a = all(v), max = Math.max(...MODES.map(m => cross(m.id, +v.z, v.sw, false).end)), now = clamp(s.t / RUN) * max, small = g.w < 560, x0 = small ? 6 : 5, W = 90, L = W / (v.sw + 1);
    a.forEach((m, r) => {
      const y = 15 + r * 31, done = now >= m.end;
      g.text(x0 - 1, y - 8, m.n, { al: 'left', b: true, size: 14 }); g.text(96, y - 8, m.stop && done ? 'descartada en S1' : done ? `${nf(m.end, 1)} µs` : `${nf(now, 1)} µs`, { al: 'right', size: 13, mono: true, c: done ? (m.stop || v.bad ? 'bad' : 'ok') : 'ink-2' });
      for (let i = 0; i <= v.sw; i++) {
        const X = x0 + i * L, st = m.q[i], k = st === undefined ? 0 : clamp((now - st) / m.T), w = L - (small ? 5.5 : 3.6), bx = X + (small ? 2.8 : 1.8);
        g.rect(bx, y - 1.6, w, 5, { c: 'soft', line: 'line', r: 4 }); if (k > 0) g.rect(bx, y - 1.6, w * k, 5, { c: v.bad ? 'bad' : k < 1 ? 'acc' : 'ok', r: 4 });
      }
      for (let i = 0; i <= v.sw + 1; i++) {
        const X = x0 + i * L, st = m.q[i - 1], full = i > 0 && i <= v.sw && st !== undefined && now >= st && now < st + m.w;
        g.dot(X, y + .9, small ? 7 : 10, { c: full ? 'p2' : i === 0 || i === v.sw + 1 ? 'ink-2' : 'body', line: 'bg', lw: 2 }); g.text(X, y + 10.5, i === 0 ? 'PC1' : i === v.sw + 1 ? 'SRV' : 'S' + i, { size: small ? 11 : 12, c: full ? 'p2' : 'ink-2' });
      }
    });
  },
});

type P3 = [number, number, number];
const MEM: [id: string, name: string, p: P3][] = [['rom', 'ROM', [-4.2, .3, -2.5]], ['fl', 'Flash', [-4.2, .3, 0]], ['nv', 'NVRAM', [-4.2, .3, 2.5]]];
export const ARRANQUE = viz({
  alt: 'La placa de un router con sus memorias, su procesador y sus interfaces. Durante el arranque, el sistema y la configuración se copian a la RAM.', h: 500, hm: 430, cam: [-20, 40, 15.5], look: [.3, 0, .2],
  ctl: [{ k: 'pick', id: 'g', label: 'Antes del corte de luz', opts: [['no', 'No se guardó el cambio'], ['si', 'Se guardó con copy']], v: 'no' }],
  steps: [
    { t: 'Prueba de encendido', x: 'El procesador ejecuta el primer programa, que está en la ROM. Revisa la CPU y las memorias. La RAM está vacía.', d: 1.8 },
    { t: 'Programa de arranque', x: 'También sale de la ROM. No sabe enrutar: solo sabe buscar un sistema.', d: 1.8 },
    { t: 'El sistema, a la RAM', x: 'Encuentra la imagen en la flash, comprueba que esté intacta y la copia a la RAM. En la consola aparecen los numerales.', d: 3 },
    { t: 'La configuración, a la RAM', x: 'El IOS ya manda. Lee startup-config de la NVRAM y arma con ella running-config.', d: 2.2 },
    { t: 'Las interfaces despiertan', x: 'Cada línea aplicada tiene efecto. Las interfaces se activan y en la consola aparece R9>.', d: 1.6 },
    { t: 'Un cambio', x: 'Alguien agrega una ruta. Funciona al instante, y por ahora vive solo en la RAM. Si se guarda, viaja a la NVRAM.', d: 2.2 },
    { t: 'Se corta la luz', x: 'La RAM se vacía. Con ella se van el sistema en marcha, las tablas y todo lo que no se guardó. Las otras tres conservan lo suyo.', d: 1.6 },
    { t: 'Vuelve la luz', x: 'El arranque se repite entero. La ruta nueva reaparece solo si estaba en la NVRAM.', d: 3.4 },
  ],
  out(_s, v, e) {
    const i = e.step, end = i === 7 && e.k >= 1, on = i > 2 && i < 6 || end;
    return [['Sistema en RAM', on || i === 2 && e.k >= 1 ? 'sí' : i === 2 || i === 7 ? 'cargando' : 'no'], ['Configuración', i > 3 && i < 6 || end || i === 3 && e.k >= 1 ? 'aplicada' : 'ninguna'], ['Ruta nueva', i < 5 ? 'todavía no existe' : i === 5 ? (v.g === 'si' ? 'en uso y guardada' : 'en uso, sin guardar') : v.g === 'si' ? (end ? 'recuperada' : 'a salvo en la NVRAM') : 'perdida']];
  },
  scene(k) {
    k.box([12, .16, 7.6], 'body-2', [.4, -.1, 0], { r: .08 });
    const M = MEM.map(([, n, p]) => { const m = k.box([1.9, .5, 1.5], 'body', p); k.tag(n, m, .75); return m; });
    const ram = k.box([2.7, .5, 3.9], 'body', [3, .3, 0]); k.tag('RAM', [3, .3, -2.1], .8);
    const cpu = k.box([1.7, .36, 1.7], 'body', [-.7, .24, 0]); k.tag('CPU', cpu, .7);
    const slot = (z: number, d: number) => { const m = k.box([2.3, .22, d], 'acc', [3, .68, z]); m.visible = false; return m; }, ios = slot(-.85, 1.7), cfg = slot(.7, .9), rt = slot(1.5, .45), saved = k.box([1.5, .2, .8], 'p3', [-4.2, .66, 2.35]), nr = k.box([1.5, .2, .3], 'p4', [-4.2, .66, 3]), img = k.box([1.5, .2, 1], 'acc', [-4.2, .66, 0]);
    k.tag('IOS', ios, .4); k.tag('running-config', cfg, .4); k.tag('ruta nueva', rt, .4, 'p4');
    const I = [-1.6, 0, 1.6].map((z, i) => { const m = k.box([.7, .6, 1], 'body', [6, .35, z]); k.tag('Gi0/0/' + i, m, .6); return m; });
    const L = MEM.map(([, , p]) => k.path([[p[0] + .95, .1, p[2]], [-.7, .1, p[2] * .45], [-.7, .1, 0]], 'line', { r: .04 })), R = k.path([[-.7, .1, 0], [1.65, .1, 0]], 'line', { r: .04 });
    const q = Array.from({ length: 4 }, () => k.pkt('acc', .34));
    return (_s, v, e) => {
      const i = e.step, u = e.k, sv = v.g === 'si'; q.forEach(m => { m.visible = false; }); saved.visible = true; img.visible = true;
      const flow = (l: number, c: 'acc' | 'p2' | 'p3' | 'p4', toRam: boolean, back = false) => q.forEach((m, j) => { const x = (e.u * .75 + j / 4) % 1, y = back ? 1 - x : x; k.tint(m, c, 1, .4); if (toRam && y > .5) k.go(m, R, y * 2 - 1, .3); else k.go(m, L[l], toRam ? y * 2 : y, .3); });
      const a = i === 7 ? clamp(u * 1.7) : 1, b = i === 7 ? clamp(u * 2.5 - 1.5) : 1, dark = i === 6;
      const put = (m: typeof ios, ok: boolean, s = 1) => { m.visible = ok && s > .02; m.scale.x = Math.max(.02, s); };
      put(ios, i === 2 || i > 2 && i < 6 || i === 7, i === 2 ? u : i === 7 ? a : 1); put(cfg, i > 2 && i < 6 || i === 7, i === 3 ? u : i === 7 ? b : 1); put(rt, i === 5 || i === 7 && sv, i === 5 ? clamp(u * 2.5) : b);
      nr.visible = sv && (i > 5 || i === 5 && u >= .95);
      k.tint(cfg, 'p3'); k.tint(rt, 'p4'); k.tint(ram, i === 6 ? 'bad' : 'body', 1, 0); k.tint(cpu, dark ? 'body' : 'p1', 1, dark ? 0 : .25);
      M.forEach((m, j) => k.tint(m, !dark && (i < 2 && j === 0 || i === 2 && j === 1 || i === 3 && j === 2) ? 'p2' : 'body', 1, 0));
      I.forEach((m, j) => { const on = j < 2 && (i === 4 ? u > .3 + j * .4 : i === 5 || i === 7 && u >= 1); k.tint(m, on ? 'ok' : 'body', 1, on ? .3 : 0); });
      if (i < 2 && u < 1) flow(0, 'p2', false); else if (i === 2 && u < 1) flow(1, 'acc', true); else if (i === 3 && u < 1) flow(2, 'p3', true); else if (i === 5 && sv && u > .35 && u < .95) flow(2, 'p4', true, true); else if (i === 7 && u < 1) { if (u < .6) flow(1, 'acc', true); else flow(2, 'p3', true); }
    };
  },
});
