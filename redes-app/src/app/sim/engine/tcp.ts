import { Dev, L4, Pkt } from './model';
import type { Net } from './net';
import { send } from './ip';
import { listener } from './services';

/** TCP: apertura en tres pasos, números de secuencia, ventana fija de 8 segmentos, retransmisión y cierre. */
export interface Conn {
  d: Dev; la: string; lp: number; ra: string; rp: number; app: string; server?: boolean;
  st: 'SYN_SENT' | 'SYN_RCVD' | 'ESTABLISHED' | 'FIN_WAIT' | 'CLOSE_WAIT' | 'LAST_ACK' | 'TIME_WAIT' | 'CLOSED';
  snd: number; una: number; rcv: number; out: string; sent: { seq: number; d: string; fl: string }[]; closing: boolean; tries: number; timer: number; tag: number; rtx: number;
  cb: Handlers; data?: any; icmp?: (code: string) => void;
}
export interface Handlers { open?: (c: Conn) => void; data?: (c: Conn, s: string) => void; close?: (c: Conn) => void; fail?: (why: 'refused' | 'timeout' | 'reset' | 'noroute' | 'unreach', c: Conn) => void }
export const MSS = 1460;
const WINDOW = 8;

export function connect(net: Net, d: Dev, ra: string, rp: number, app: string, cb: Handlers): Conn {
  const c = mk(d, '', 49152 + (net.id() % 16000), ra, rp, app, cb, net.id());
  c.st = 'SYN_SENT'; d.rt.conns.push(c);
  c.icmp = code => { if (c.st === 'SYN_SENT') { kill(c); cb.fail?.('unreach', c); } void code; };
  seg(net, c, 'SYN', '', true);
  return c;
}
const mk = (d: Dev, la: string, lp: number, ra: string, rp: number, app: string, cb: Handlers, tag: number): Conn => ({ d, la, lp, ra, rp, app, st: 'CLOSED', snd: 0, una: 0, rcv: 0, out: '', sent: [], closing: false, tries: 0, timer: 0, tag, rtx: 0, cb });
export function write(net: Net, c: Conn, s: string) { c.out += s; pump(net, c); }
export function close(net: Net, c: Conn) { c.closing = true; pump(net, c); }
export function abort(net: Net, c: Conn) { if (c.st !== 'CLOSED') raw(net, c, 'RST,ACK', c.snd, ''); kill(c); }
function kill(c: Conn) { c.st = 'CLOSED'; c.timer = -1; c.d.rt.conns = c.d.rt.conns.filter((x: Conn) => x !== c); }

function raw(net: Net, c: Conn, fl: string, seq: number, d: string): boolean {
  const b: L4 = { k: 'tcp', sp: c.lp, dp: c.rp, seq, ack: c.rcv, fl, len: d.length, d, app: c.app };
  return send(net, c.d, c.ra, b, 20 + d.length, { tag: c.tag, ...(c.la ? { src: c.la } : {}) });
}
/** Envía un segmento que ocupa números de secuencia y lo guarda hasta que lo confirmen. */
function seg(net: Net, c: Conn, fl: string, d: string, first = false) {
  c.sent.push({ seq: c.snd, d, fl });
  const ok = raw(net, c, fl, c.snd, d);
  c.snd += d.length || 1;
  if (first && !ok) { net.at(1, () => { if (c.st === 'SYN_SENT') { kill(c); c.cb.fail?.('noroute', c); } }); return; }
  if (c.sent.length === 1) arm(net, c);
}
function arm(net: Net, c: Conn) {
  const n = ++c.timer;
  net.at(1000 * 2 ** c.tries, () => {
    if (c.timer !== n || !c.sent.length) return;
    if (++c.tries > 4) { const syn = c.st === 'SYN_SENT'; kill(c); c.cb.fail?.(syn ? 'timeout' : 'reset', c); return; }
    c.rtx++;
    for (const s of c.sent) raw(net, c, s.fl, s.seq, s.d);
    arm(net, c);
  });
}
function pump(net: Net, c: Conn) {
  if (c.st !== 'ESTABLISHED' && c.st !== 'CLOSE_WAIT') return;
  while (c.out && c.sent.length < WINDOW) { const d = c.out.slice(0, MSS); c.out = c.out.slice(MSS); seg(net, c, c.out ? 'ACK' : 'PSH,ACK', d); }
  if (c.closing && !c.out) { c.st = c.st === 'CLOSE_WAIT' ? 'LAST_ACK' : 'FIN_WAIT'; seg(net, c, 'FIN,ACK', ''); }
}
export function tcpIn(net: Net, d: Dev, p: Pkt) {
  const b = p.b as Extract<L4, { k: 'tcp' }>, has = (f: string) => b.fl.includes(f);
  let c: Conn | undefined = d.rt.conns.find((x: Conn) => x.lp === b.dp && x.rp === b.sp && x.ra === p.src && (!x.la || x.la === p.dst));
  if (!c) {
    const srv = has('SYN') && !has('ACK') ? listener(net, d, b.dp) : null;
    if (srv) {
      c = mk(d, p.dst, b.dp, p.src, b.sp, srv.app, srv, p.tag); c.server = true; c.st = 'SYN_RCVD'; c.rcv = b.seq + 1;
      d.rt.conns.push(c); net.note(`El puerto ${b.dp} está abierto (${srv.app}). Acepta con SYN,ACK.`);
      return seg(net, c, 'SYN,ACK', '');
    }
    if (has('RST')) return;
    if (has('SYN')) net.note(`Ningún servicio escucha en el puerto ${b.dp}. Rechaza con RST.`, true);
    send(net, d, p.src, { k: 'tcp', sp: b.dp, dp: b.sp, seq: b.ack, ack: b.seq + b.len + (has('SYN') || has('FIN') ? 1 : 0), fl: 'RST,ACK', len: 0, d: '' }, 20, { src: p.dst, tag: p.tag });
    return;
  }
  c.la ||= p.dst;
  if (has('RST')) { const s = c.st; kill(c); net.note('El otro extremo cortó la conexión.'); if (s === 'TIME_WAIT') return; c.cb.fail?.(s === 'SYN_SENT' ? 'refused' : 'reset', c); return; }
  if (c.st === 'SYN_SENT') {
    if (!has('SYN') || !has('ACK')) return;
    c.rcv = b.seq + 1; c.sent = []; c.una = b.ack; c.tries = 0; c.timer++; c.st = 'ESTABLISHED';
    net.note('Recibió SYN,ACK. Confirma con ACK: conexión establecida.');
    raw(net, c, 'ACK', c.snd, ''); c.cb.open?.(c); return pump(net, c);
  }
  if (has('ACK') && b.ack > c.una) {
    c.una = b.ack; c.sent = c.sent.filter(s => s.seq + (s.d.length || 1) > b.ack); c.tries = 0;
    if (c.sent.length) arm(net, c); else c.timer++;
    if (c.st === 'SYN_RCVD') { c.st = 'ESTABLISHED'; net.note('Tercer paso completo: conexión establecida.'); c.cb.open?.(c); }
    if (c.st === 'LAST_ACK' && !c.sent.length) return kill(c);
  }
  let ack = has('SYN');
  if (b.len) {
    ack = true;
    if (b.seq === c.rcv) { c.rcv += b.len; net.note(`Recibe ${b.len} bytes en orden. Confirma hasta el ${c.rcv}.`); c.cb.data?.(c, b.d); }
    else net.note(b.seq < c.rcv ? 'Datos repetidos: los descarta y vuelve a confirmar.' : `Falta un segmento: esperaba el ${c.rcv} y llegó el ${b.seq}.`);
  }
  if (has('FIN')) {
    ack = true;
    if (b.seq + b.len === c.rcv) {
      c.rcv++;
      if (c.st === 'ESTABLISHED') { c.st = 'CLOSE_WAIT'; c.cb.close?.(c); c.closing = true; }
      else if (c.st === 'FIN_WAIT') { c.st = 'TIME_WAIT'; const x = c; c.cb.close?.(c); net.at(60000, () => kill(x)); }
    }
  }
  if (ack) raw(net, c, 'ACK', c.snd, '');
  pump(net, c);
}
