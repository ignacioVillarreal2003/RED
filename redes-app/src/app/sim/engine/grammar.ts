import { canon, is6, maskLen, parse4, parseMac } from './addr';

/** Analizador de órdenes: abreviaturas, ayuda con «?», Tab y los errores típicos de IOS. */

/** Patrón: palabras fijas, `<tipo>` para un dato y `(a|b)` para una opción. `~` admite «no» y `no ` lo exige; tras `/`, lo demás sobra con «no». */
export type Cmd<C> = [pattern: string, run: (c: C, a: any[], no: boolean) => void, when?: (c: C) => boolean];
interface Tok { k: 'kw' | 'arg' | 'alt'; v: string; alts?: string[]; opt?: boolean }
interface Comp<C> { toks: Tok[]; no: boolean; only: boolean; run: Cmd<C>[1]; when?: Cmd<C>[2]; words: string[] }

export const TYPES = ['GigabitEthernet', 'FastEthernet', 'Serial', 'Vlan', 'Loopback', 'Ethernet'];
export function ifName(s: string): string | null {
  const m = /^([a-z]+)\s*(\d+(?:\/\d+)*(?:\.\d+)?)$/i.exec(s.trim());
  const t = m && TYPES.find(x => x.toLowerCase().startsWith(m[1].toLowerCase()));
  return t ? t + m![2] : null;
}
const ARG: Record<string, [(s: string) => any, string]> = {
  ip: [s => (parse4(s) !== null ? canon(s) : null), 'A.B.C.D  Dirección IPv4'],
  mask: [s => (parse4(s) !== null ? canon(s) : null), 'A.B.C.D  Máscara de subred'],
  wild: [s => (parse4(s) !== null ? canon(s) : null), 'A.B.C.D  Máscara wildcard'],
  ip6: [s => (is6(s) ? canon(s) : null), 'X:X:X::X  Dirección IPv6'],
  pfx: [s => { const [a, l] = s.split('/'); const c = is6(a) ? canon(a) : null; return c && /^\d+$/.test(l ?? '') && +l <= 128 ? { a: c, len: +l } : null; }, 'X:X:X::X/<0-128>  Prefijo IPv6'],
  mac: [parseMac, 'H.H.H  Dirección MAC'],
  word: [s => s, 'WORD  Un nombre o una dirección'],
  if: [ifName, 'Interfaz, por ejemplo g0/0'],
  vlans: [s => (/^\d+(-\d+)?(,\d+(-\d+)?)*$/.test(s) ? s : null), 'LISTA  VLAN, por ejemplo 10,20,30-35'],
};
function arg(t: string, s: string): any {
  const r = /^(\d+)-(\d+)$/.exec(t);
  if (r) return /^\d+$/.test(s) && +s >= +r[1] && +s <= +r[2] ? +s : null;
  return ARG[t][0](s);
}
export function compile<C>(cmds: Cmd<C>[]): Comp<C>[] {
  return cmds.map(([p, run, when]) => {
    const only = p.startsWith('no '), no = only || p.startsWith('~'); let opt = false; const toks: Tok[] = [];
    for (const w of p.replace(/^~|^no /, '').trim().split(/\s+/)) {
      if (w === '/') { opt = true; continue; }
      toks.push(w[0] === '<' ? { k: 'arg', v: w.slice(1, -1), opt } : w[0] === '(' ? { k: 'alt', v: w, alts: w.slice(1, -1).split('|'), opt } : { k: 'kw', v: w, opt });
    }
    return { toks, no, only, run, when, words: [] };
  });
}
export type Parsed<C> = { ok: true; run: Cmd<C>[1]; args: any[]; no: boolean; text: string } | { ok: false; why: 'invalid' | 'incomplete' | 'ambiguous'; at: number };
interface St<C> { c: Comp<C>; p: number; a: any[]; skip: number; w: string[] }

const split = (line: string) => [...line.matchAll(/\S+/g)].map(m => ({ s: m[0], at: m.index! }));
/** Recorre las palabras y conserva las órdenes que siguen siendo posibles. */
function walk<C>(cmds: Comp<C>[], words: { s: string; at: number }[], no: boolean, line: string): { st: St<C>[]; bad?: number; amb?: boolean } {
  let st: St<C>[] = cmds.filter(c => (no ? c.no : !c.only)).map(c => ({ c, p: 0, a: [], skip: 0, w: [] }));
  for (let i = 0; i < words.length; i++) {
    const s = words[i].s, low = s.toLowerCase(), hold = st.filter(x => x.skip);
    if (hold.length) { st = hold.map(x => ({ ...x, skip: 0 })); continue; }
    const kws = new Set<string>();
    for (const x of st) { const t = x.c.toks[x.p]; if (t?.k === 'kw' && t.v.toLowerCase().startsWith(low)) kws.add(t.v); if (t?.k === 'alt') for (const v of t.alts!) if (v.toLowerCase().startsWith(low)) kws.add(v); }
    const exact = [...kws].find(k => k.toLowerCase() === low), pick = exact ?? (kws.size === 1 ? [...kws][0] : null);
    if (kws.size > 1 && !pick) return { st: [], bad: words[i].at, amb: true };
    const nx: St<C>[] = [];
    for (const x of st) {
      const t = x.c.toks[x.p]; if (!t) continue;
      if (pick) { if (t.k === 'kw' && t.v === pick) nx.push({ ...x, p: x.p + 1, w: [...x.w, pick] }); else if (t.k === 'alt' && t.alts!.includes(pick)) nx.push({ ...x, p: x.p + 1, a: [...x.a, pick], w: [...x.w, pick] }); continue; }
      if (t.k !== 'arg') continue;
      if (t.v === 'line') return { st: [{ ...x, p: x.p + 1, a: [...x.a, line.slice(words[i].at).trim()], w: [...x.w, line.slice(words[i].at).trim()] }] };
      let v = t.v === 'if' && words[i + 1] && /^[a-z]+$/i.test(s) ? ifName(s + words[i + 1].s) : null; const skip = v ? 1 : 0;
      v ??= arg(t.v, s);
      if (v !== null) nx.push({ ...x, p: x.p + 1, a: [...x.a, v], skip, w: [...x.w, typeof v === 'object' ? s : String(v)] });
    }
    if (!nx.length) return { st: [], bad: words[i].at };
    st = nx;
  }
  return { st };
}
export function parse<C>(cmds: Comp<C>[], line: string, ctx: C): Parsed<C> {
  let w = split(line); const no = /^no$/i.test(w[0]?.s ?? '') && w.length > 1; if (no) w = w.slice(1);
  const live = cmds.filter(c => !c.when || c.when(ctx)), r = walk(live, w, no, line);
  if (r.bad !== undefined) return { ok: false, why: r.amb ? 'ambiguous' : 'invalid', at: r.bad };
  const hit = r.st.find(x => x.p === x.c.toks.length) ?? (no ? r.st.find(x => x.c.toks[x.p]?.opt) : undefined);
  if (!hit) return { ok: false, why: 'incomplete', at: line.length };
  return { ok: true, run: hit.c.run, args: hit.a, no, text: (no ? 'no ' : '') + hit.w.join(' ') };
}
/** Palabras o datos que pueden seguir. */
export function options<C>(cmds: Comp<C>[], line: string, ctx: C, help: Record<string, string>): { word: string; help: string }[] {
  let w = split(line); const open = line && !/\s$/.test(line) ? w.pop() : undefined, no = /^no$/i.test(w[0]?.s ?? ''); if (no) w = w.slice(1);
  const live = cmds.filter(c => !c.when || c.when(ctx)), r = walk(live, w, no, line);
  if (r.bad !== undefined) return [];
  const o = new Map<string, string>(), pre = open?.s.toLowerCase() ?? '';
  if (!w.length && !no && live.some(c => c.no) && 'no'.startsWith(pre)) o.set('no', 'Deshacer una orden');
  for (const x of r.st) {
    const t = x.c.toks[x.p];
    if (!t) { if (!pre) o.set('<cr>', 'Ejecutar'); continue; }
    if (no && t.opt && !pre) o.set('<cr>', 'Ejecutar');
    if (t.k === 'arg') { if (!pre || arg2(t.v, open!.s)) { const h = t.v === 'line' ? 'LINE  Texto' : ARG[t.v]?.[1] ?? `<${t.v}>  Número`; const [a, ...b] = h.split('  '); o.set(a, b.join(' ')); } }
    else for (const v of t.k === 'kw' ? [t.v] : t.alts!) if (v.toLowerCase().startsWith(pre)) o.set(v, help[v] ?? '');
  }
  return [...o].map(([word, help]) => ({ word, help })).sort((a, b) => (a.word < b.word ? -1 : 1));
}
const arg2 = (t: string, s: string) => t === 'line' || /^\d+-\d+$/.test(t) || t === 'word' ? true : arg(t, s) !== null;
export const maskOk = (m: string) => maskLen(m) >= 0;
