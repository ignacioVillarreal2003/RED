import { ICONS, IconName } from '../ui/icons';
import type { Palette, Tone } from './viz';

interface Fill { c?: Tone; line?: Tone; lw?: number; a?: number; r?: number }
interface Txt { size?: number; c?: Tone; al?: CanvasTextAlign; b?: boolean; mono?: boolean; a?: number }

/** Dibujo en dos dimensiones. Las posiciones van de 0 a 100 en cada eje; los tamaños de letra, radios y grosores, en píxeles. */
export class Pen {
  w = 0; h = 0;
  constructor(private readonly c: CanvasRenderingContext2D, public pal: Palette) {}
  X = (x: number) => (x / 100) * this.w;
  Y = (y: number) => (y / 100) * this.h;
  clear() { this.c.clearRect(0, 0, this.w, this.h); }

  line(x1: number, y1: number, x2: number, y2: number, tone: Tone = 'line', lw = 2, dash: number[] = [], a = 1) {
    const c = this.c; c.save(); c.globalAlpha = a; c.strokeStyle = this.pal[tone]; c.lineWidth = lw; c.lineCap = dash.length ? 'butt' : 'round'; c.setLineDash(dash);
    c.beginPath(); c.moveTo(this.X(x1), this.Y(y1)); c.lineTo(this.X(x2), this.Y(y2)); c.stroke(); c.restore();
  }
  poly(p: [number, number][], tone: Tone = 'acc', lw = 2, a = 1, fill?: Tone) {
    if (p.length < 2) return;
    const c = this.c; c.save(); c.globalAlpha = a; c.lineJoin = 'round'; c.lineWidth = lw; c.beginPath();
    p.forEach(([x, y], i) => (i ? c.lineTo(this.X(x), this.Y(y)) : c.moveTo(this.X(x), this.Y(y))));
    if (fill) { c.fillStyle = this.pal[fill]; c.fill(); }
    if (lw) { c.strokeStyle = this.pal[tone]; c.stroke(); }
    c.restore();
  }
  /** `w` y `h` también en la escala de 0 a 100. */
  rect(x: number, y: number, w: number, h: number, o: Fill = {}) {
    const c = this.c; c.save(); c.globalAlpha = o.a ?? 1; c.beginPath(); c.roundRect(this.X(x), this.Y(y), Math.max(0, this.X(w)), Math.max(0, this.Y(h)), o.r ?? 6); this.paint(o); c.restore();
  }
  dot(x: number, y: number, r: number, o: Fill = {}) {
    const c = this.c; c.save(); c.globalAlpha = o.a ?? 1; c.beginPath(); c.arc(this.X(x), this.Y(y), Math.max(0, r), 0, 7); this.paint(o); c.restore();
  }
  private paint(o: Fill) {
    if (o.c) { this.c.fillStyle = this.pal[o.c]; this.c.fill(); }
    if (o.line) { this.c.strokeStyle = this.pal[o.line]; this.c.lineWidth = o.lw ?? 1.5; this.c.stroke(); }
  }
  text(x: number, y: number, s: string, o: Txt = {}) {
    const c = this.c; c.save(); c.globalAlpha = o.a ?? 1; c.fillStyle = this.pal[o.c ?? 'ink']; c.textAlign = o.al ?? 'center'; c.textBaseline = 'middle';
    c.font = `${o.b ? 650 : 450} ${o.size ?? 14}px ${o.mono ? "'Atkinson Hyperlegible Mono Variable', monospace" : "'Atkinson Hyperlegible Next Variable', sans-serif"}`;
    c.fillText(s, this.X(x), this.Y(y)); c.restore();
  }
  /** Equipo con su nombre debajo. */
  dev(icon: IconName, x: number, y: number, name = '', o: { c?: Tone; size?: number; on?: boolean; a?: number } = {}) {
    const c = this.c, z = o.size ?? 46, px = this.X(x), py = this.Y(y);
    c.save(); c.globalAlpha = o.a ?? 1; c.beginPath(); c.roundRect(px - z / 2, py - z / 2, z, z, 10); c.fillStyle = this.pal.bg; c.fill(); c.lineWidth = o.on ? 2.5 : 1.5; c.strokeStyle = this.pal[o.on || o.c ? (o.c ?? 'acc') : 'line']; c.stroke();
    c.translate(px - z * .33, py - z * .33); c.scale((z * .66) / 40, (z * .66) / 40); c.lineWidth = 2.2; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = this.pal[o.c ?? 'ink']; c.stroke(new Path2D(ICONS[icon])); c.restore();
    if (name) this.textPx(px, py + z / 2 + 12, name, { size: 13, b: true, a: o.a });
  }
  textPx(px: number, py: number, s: string, o: Txt = {}) { this.text((px / this.w) * 100, (py / this.h) * 100, s, o); }
  /** Etiqueta con fondo. */
  tag(x: number, y: number, s: string, tone: Tone = 'acc', size = 12, a = 1) {
    const c = this.c; c.save(); c.globalAlpha = a; c.font = `650 ${size}px 'Atkinson Hyperlegible Mono Variable', monospace`; const w = c.measureText(s).width + 12, px = Math.min(this.w - w / 2 - 2, Math.max(w / 2 + 2, this.X(x)));
    c.beginPath(); c.roundRect(px - w / 2, this.Y(y) - size * .8, w, size * 1.6, 5); c.fillStyle = this.pal[tone]; c.fill(); c.fillStyle = this.pal.bg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, px, this.Y(y) + .5); c.restore();
  }
}
