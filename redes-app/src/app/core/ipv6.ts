/** Lee una dirección IPv6 en cualquiera de sus formas. Devuelve ocho hextetos de cuatro dígitos o el motivo del error. */
export function parse6(raw: string): { h: string[] } | { e: string } {
  const s = raw.replace(/\s+/g, '').toLowerCase();
  if (!s) return { e: 'Escribe una dirección.' };
  if (s.includes('/')) return { e: 'La parte que sigue a la barra es el prefijo. Escribe solo la dirección.' };
  if (s.includes('.')) return { e: 'Los puntos son de IPv4. En IPv6 los grupos se separan con dos puntos.' };
  const x = s.match(/[^0-9a-f:]/);
  if (x) return { e: `«${x[0]}» no es un dígito hexadecimal. Van del 0 al 9 y de la A a la F.` };
  if (s.includes(':::')) return { e: 'Hay tres dos puntos seguidos. El símbolo es ::, y nada más.' };
  const p = s.split('::');
  if (p.length > 2) return { e: 'Los dos puntos dobles aparecen más de una vez, y no se puede saber cuántos ceros van en cada lugar.' };
  const g = p.map(q => (q ? q.split(':') : []));
  if (g.flat().includes('')) return { e: 'Sobran dos puntos al principio o al final.' };
  const long = g.flat().find(q => q.length > 4);
  if (long) return { e: `«${long}» tiene ${long.length} dígitos. Cada hexteto lleva cuatro como máximo.` };
  const n = g.flat().length;
  if (p.length === 1 && n !== 8) return { e: `Hay ${n} ${n === 1 ? 'hexteto' : 'hextetos'} y hacen falta 8. Si ${n < 8 ? 'los que faltan son ceros, usa ::.' : 'sobra alguno, revisa dónde cortaste.'}` };
  if (p.length === 2 && n > 7) return { e: 'Ya están los ocho hextetos: los dos puntos dobles no reemplazan nada.' };
  return { h: [...g[0], ...Array(8 - n).fill('0'), ...(g[1] ?? [])].map(q => q.padStart(4, '0')) };
}
/** Primera de las cadenas de ceros más largas, de dos o más hextetos: [inicio, largo]. */
export function zeros6(h: string[]): [number, number] {
  let best: [number, number] = [-1, 0];
  for (let i = 0; i < 8; i++) { let n = 0; while (i + n < 8 && h[i + n] === '0000') n++; if (n > 1 && n > best[1]) best = [i, n]; i += n; }
  return best;
}
export const strip6 = (q: string) => q.replace(/^0{1,3}/, '');
export function zip6(h: string[]) {
  const [a, n] = zeros6(h), s = h.map(strip6);
  return n ? `${s.slice(0, a).join(':')}::${s.slice(a + n).join(':')}` : s.join(':');
}
