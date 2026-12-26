/** Direcciones IPv4, IPv6 y MAC. Dentro del simulador, toda dirección IP es un texto en su forma canónica. */

export const is6 = (s: string) => s.includes(':');

export function parse4(s: string): number | null {
  const p = s.trim().split('.');
  if (p.length !== 4 || p.some(x => !/^\d{1,3}$/.test(x) || +x > 255)) return null;
  return p.reduce((a, x) => a * 256 + +x, 0);
}
export const str4 = (n: number) => [24, 16, 8, 0].map(b => Math.floor(n / 2 ** b) % 256).join('.');

export function parse6(s: string): bigint | null {
  s = s.trim().toLowerCase();
  if (!/^[0-9a-f:]+$/.test(s) || s.includes(':::')) return null;
  const halves = s.split('::');
  if (halves.length > 2) return null;
  const part = (x: string) => (x ? x.split(':') : []);
  const a = part(halves[0]), b = halves.length === 2 ? part(halves[1]) : [];
  const gap = 8 - a.length - b.length;
  if (halves.length === 2 ? gap < 1 : gap !== 0) return null;
  const all = [...a, ...Array<string>(gap).fill('0'), ...b];
  if (all.some(h => !/^[0-9a-f]{1,4}$/.test(h))) return null;
  return all.reduce((v, h) => (v << 16n) | BigInt('0x' + h), 0n);
}
/** Forma corta de RFC 5952: sin ceros a la izquierda y con «::» en la serie más larga. */
export function str6(n: bigint): string {
  const h = Array.from({ length: 8 }, (_, i) => Number((n >> BigInt(112 - 16 * i)) & 0xffffn));
  let at = -1, len = 1;
  for (let i = 0; i < 8; i++) { let j = i; while (j < 8 && !h[j]) j++; if (j - i > len) { at = i; len = j - i; } if (j > i) i = j; }
  const hex = (x: number[]) => x.map(v => v.toString(16)).join(':');
  return at < 0 ? hex(h) : `${hex(h.slice(0, at))}::${hex(h.slice(at + len))}`;
}

const cache = new Map<string, bigint>();
/** Valor numérico de una dirección de cualquiera de las dos familias. */
export function num(s: string): bigint {
  let v = cache.get(s);
  if (v === undefined) {
    v = is6(s) ? parse6(s) ?? 0n : BigInt(parse4(s) ?? 0);
    if (cache.size > 5000) cache.clear();
    cache.set(s, v);
  }
  return v;
}
export const bits = (s: string) => (is6(s) ? 128 : 32);
const back = (n: bigint, six: boolean) => (six ? str6(n) : str4(Number(n)));
export function netOf(ip: string, len: number): string { const h = BigInt(bits(ip) - len); return back((num(ip) >> h) << h, is6(ip)); }
export function inNet(ip: string, net: string, len: number): boolean {
  if (is6(ip) !== is6(net)) return false;
  const h = BigInt(bits(ip) - len);
  return num(ip) >> h === num(net) >> h;
}
export const bcast = (ip: string, len: number) => str4(Number(num(ip) | ((1n << BigInt(32 - len)) - 1n)));
export const plus = (ip: string, k: number) => back(num(ip) + BigInt(k), is6(ip));
export const canon = (s: string): string | null => { const n = is6(s) ? parse6(s) : parse4(s); return n === null ? null : typeof n === 'bigint' ? str6(n) : str4(n); };

export const lenMask = (len: number) => str4(len ? 2 ** 32 - 2 ** (32 - len) : 0);
/** Longitud de una máscara, o -1 si sus unos no son contiguos. */
export function maskLen(mask: string): number {
  const n = parse4(mask);
  if (n === null) return -1;
  const s = n.toString(2).padStart(32, '0');
  return /^1*0*$/.test(s) ? s.replace(/0+$/, '').length : -1;
}
/** Compara con una máscara wildcard: los bits en 1 no importan. */
export const wildMatch = (ip: string, base: string, wild: string) => ((num(ip) ^ num(base)) & ~num(wild) & 0xffffffffn) === 0n;
export const flip = (mask: string) => str4(2 ** 32 - 1 - (parse4(mask) ?? 0));

/** Error de una dirección de host dentro de su red, o null si sirve. */
export function hostProblem(ip: string, len: number): string | null {
  if (len < 31 && ip === netOf(ip, len)) return `${ip} es la dirección de la red ${ip}/${len}. No se puede asignar a un equipo.`;
  if (len < 31 && ip === bcast(ip, len)) return `${ip} es la dirección de difusión de su red. No se puede asignar a un equipo.`;
  const a = +ip.split('.')[0];
  if (a === 0 || a === 127 || a >= 224) return `${ip} pertenece a un rango reservado.`;
  return null;
}

export const FF = 'ffffffffffff';
export const macIos = (m: string) => `${m.slice(0, 4)}.${m.slice(4, 8)}.${m.slice(8)}`;
export const macWin = (m: string) => m.match(/../g)!.join('-').toUpperCase();
export function parseMac(s: string): string | null { const m = s.toLowerCase().replace(/[.:-]/g, ''); return /^[0-9a-f]{12}$/.test(m) ? m : null; }
const iid = (mac: string) => BigInt('0x' + (parseInt(mac.slice(0, 2), 16) ^ 2).toString(16).padStart(2, '0') + mac.slice(2, 6) + 'fffe' + mac.slice(6));
export const eui64 = (prefix: string, mac: string) => str6(((num(prefix) >> 64n) << 64n) | iid(mac));
export const linkLocal = (mac: string) => eui64('fe80::', mac);
export const isLL = (ip: string) => is6(ip) && num(ip) >> 118n === 0x3fan;
export const isMc = (ip: string) => (is6(ip) ? num(ip) >> 120n === 0xffn : +ip.split('.')[0] >= 224 && +ip.split('.')[0] < 240);
export const solicited = (ip: string) => str6((0xff0200000000000000000001ffn << 24n) | (num(ip) & 0xffffffn));
export const mcMac = (ip: string) => is6(ip) ? '3333' + (num(ip) & 0xffffffffn).toString(16).padStart(8, '0') : '01005e' + (num(ip) & 0x7fffffn).toString(16).padStart(6, '0');

/** «10,20-22» como conjunto de VLAN. */
export function vlanSet(s: string): Set<number> {
  const o = new Set<number>();
  for (const p of s.split(',')) { const [a, b] = p.split('-').map(Number); for (let v = a; v <= (b || a); v++) o.add(v); }
  return o;
}
export function vlanStr(v: Iterable<number>): string {
  const s = [...v].sort((a, b) => a - b), o: string[] = [];
  for (let i = 0; i < s.length; i++) { let j = i; while (s[j + 1] === s[j] + 1) j++; o.push(j > i ? `${s[i]}-${s[j]}` : `${s[i]}`); i = j; }
  return o.join(',');
}
