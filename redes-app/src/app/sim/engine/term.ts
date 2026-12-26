import { Dev } from './model';
import type { Net } from './net';
import { Conn, abort, connect, write } from './tcp';
import { resolve } from './services';
import { probe, PingRes } from './ip';

/** Base de las dos terminales: la de routers y switches, y la consola de los equipos. */
export abstract class Term {
  buf = '';
  busy = false;
  history: string[] = [];
  changed: () => void = () => {};
  protected run = 0;
  protected ask?: { q: string; hide?: boolean; cb: (s: string) => void };
  protected sub?: Conn;
  constructor(readonly net: Net, readonly d: Dev) {}

  abstract get ps(): string;
  protected abstract exec(line: string): void;
  /** Texto que va antes del cursor. */
  get prompt() { return this.busy || this.sub ? '' : this.ask ? this.ask.q : this.ps; }
  get hidden() { return this.sub ? /[Pp]assword: ?$/.test(this.buf) : !!this.ask?.hide; }
  get live() { return !this.busy || !!this.sub; }

  print(s = '') { this.write(s + '\n'); }
  write(s: string) { this.buf += s; if (this.buf.length > 60000) this.buf = this.buf.slice(-40000); this.changed(); }
  clear() { this.buf = ''; this.changed(); }
  input(line: string) {
    const hide = this.hidden;
    this.write(this.prompt + (hide ? '' : line) + '\n');
    if (this.sub) { write(this.net, this.sub, line + '\n'); return; }
    if (this.ask) { const a = this.ask; this.ask = undefined; a.cb(line); if (!this.busy) this.idle(); return; }
    if (this.busy) return;
    if (line.trim() && !hide) { this.history.push(line); if (this.history.length > 60) this.history.shift(); }
    this.exec(line);
    if (!this.busy) this.idle();
  }
  /** La terminal quedó lista para otra orden. */
  protected idle() { this.changed(); }
  protected begin() { this.busy = true; return ++this.run; }
  protected end() { this.busy = false; this.sub = undefined; this.idle(); }
  interrupt() {
    if (this.sub) { const c = this.sub; this.sub = undefined; abort(this.net, c); }
    if (this.half) { this.fact(this.half, false); this.half = ''; }
    this.ask = undefined; this.run++; this.write('^C\n'); this.busy = false; this.idle();
  }
  /** Orden larga en curso: si se corta con Ctrl+C, queda registrada como incompleta. */
  private half = '';
  protected fact(cmd: string, ok?: boolean, out?: string) { this.net.facts.push({ dev: this.d.g.name, cmd, ok, out }); if (this.net.facts.length > 500) this.net.facts.shift(); }

  /** Repite una prueba de eco, con los tiempos reales de la red simulada. */
  protected pings(dst: string, n: number, gap: number, o: Parameters<typeof probe>[3], each: (r: PingRes) => void, done: (rs: PingRes[]) => void) {
    const tok = this.begin(), rs: PingRes[] = [];
    const go = () => { if (this.run !== tok) return; probe(this.net, this.d, dst, o, r => { if (this.run !== tok) return; rs.push(r); each(r); if (rs.length < n) this.net.at(gap, go); else { done(rs); this.fact('ping ' + dst + (o?.size ? ' -l ' + o.size : '') + (o?.df ? ' -f' : ''), rs.some(x => x.ok)); this.end(); } }); };
    go();
  }
  protected trace(dst: string, udp: boolean, line: (ttl: number, rs: PingRes[]) => void, done: () => void, max = 30) {
    const tok = this.begin(); let ttl = 1, rs: PingRes[] = []; this.half = 'tracert ' + dst;
    const go = () => { if (this.run !== tok) return; probe(this.net, this.d, dst, { ttl, udp, wait: 1500 }, r => {
      if (this.run !== tok) return; rs.push(r);
      if (rs.length < 3) return go();
      line(ttl, rs);
      const last = rs.some(x => x.kind === 'reply' || x.kind === 'port'), stop = last || rs.every(x => !['ttl', 'timeout'].includes(x.kind)) || ttl >= max;
      if (stop) { done(); this.half = ''; this.fact('tracert ' + dst, last); this.end(); } else { ttl++; rs = []; go(); }
    }); };
    go();
  }
  protected remoteTo(host: string, port: number, login?: { user: string; pass: string }, app = port === 22 ? 'SSH' : 'Telnet') {
    const tok = this.begin();
    resolve(this.net, this.d, host, r => {
      if (this.run !== tok) return;
      if (r.ip === null) { this.print(`No se pudo resolver el nombre ${host}.`); this.end(); return; }
      this.write(`Trying ${r.ip} ...`);
      const c = connect(this.net, this.d, r.ip, port, app, {
        open: () => { if (this.run !== tok) return; this.write(' Open\n'); this.sub = c; if (login) write(this.net, c, `${login.user}\t${login.pass}\n`); this.fact(app.toLowerCase() + ' ' + host, true); this.changed(); },
        data: (_, s) => { if (this.run === tok) this.write(s); },
        close: () => { if (this.run === tok) { this.print(`\n[Connection to ${r.ip} closed by foreign host]`); this.end(); } },
        fail: w => { if (this.run === tok) { this.print(w === 'refused' ? '\n% Connection refused by remote host' : w === 'reset' ? '\n[Connection lost]' : '\n% Connection timed out; remote host not responding'); this.fact(app.toLowerCase() + ' ' + host, false); this.end(); } },
      });
    });
  }
}
/** Tabla de texto con columnas de ancho fijo. */
export const cols = (w: number[], ...c: unknown[]) => c.map((x, i) => (i < w.length ? String(x ?? '').padEnd(w[i]) : String(x ?? ''))).join('').trimEnd();
