import { Component, DestroyRef, ElementRef, HostListener, afterNextRender, computed, inject, input, output, signal, viewChild } from '@angular/core';
import { ICONS } from '../../ui/icons';
import { CABLES, Dev, Iface, Kind, Link, RANGE, SPEC, mediaOf, short } from '../engine/model';
import { a4 } from '../engine/ip';
import { Session, protoColor } from './session';

interface Wire { l: Link; x1: number; y1: number; x2: number; y2: number; d: string; a: Pt; b: Pt; why: string | null }
interface Pt { x: number; y: number; lx: number; ly: number; st: 'up' | 'blk' | 'down'; n: string }

/** Área de trabajo: equipos, cables, notas y paquetes en movimiento. */
@Component({
  selector: 'sim-canvas',
  template: `
    <svg #svg role="application" aria-label="Área de trabajo de la topología" [class]="'t-' + s().tool().t" (wheel)="wheel($event)" (pointerdown)="down($event)" (pointermove)="move($event)" (pointerup)="up($event)" (pointercancel)="up($event)" (dragover)="$event.preventDefault()" (drop)="drop($event)">
      <defs><pattern id="simgrid" width="20" height="20" patternUnits="userSpaceOnUse" [attr.patternTransform]="tf()"><circle cx="1" cy="1" r=".9" /></pattern></defs>
      <rect class="bg" width="100%" height="100%" fill="url(#simgrid)" />
      <g [attr.transform]="tf()">
        @if (range(); as r) { <circle class="range" [attr.cx]="r.x" [attr.cy]="r.y" [attr.r]="RANGE" /> }
        @for (w of wires(); track w.l.id) {
          <g class="link" [class]="'c-' + w.l.c" [class.sel]="s().sel()?.id === w.l.id" [class.glow]="s().glow().has(w.l.id)" (pointerdown)="pick($event, w.l)">
            <path class="hit" [attr.d]="w.d" /><path class="ln" [attr.d]="w.d" />
            @for (p of [w.a, w.b]; track $index) {
              @if (w.l.c !== 'wifi') { @if (p.st === 'down') { <path class="down" [attr.d]="'M' + (p.x - 4) + ' ' + (p.y - 4) + 'l8 8m0 -8l-8 8'" /> } @else { <circle [class]="p.st" [attr.cx]="p.x" [attr.cy]="p.y" r="5" /> } }
              @if (labels() && w.l.c !== 'wifi') { <text class="pl" [attr.x]="p.lx" [attr.y]="p.ly">{{ p.n }}</text> }
            }
            @if (w.l.len) { <text class="pl" [attr.x]="(w.x1 + w.x2) / 2" [attr.y]="(w.y1 + w.y2) / 2 - 7">{{ w.l.len }} m</text> }
          </g>
        }
        @if (rubber(); as r) { <line class="rub" [attr.x1]="r.x1" [attr.y1]="r.y1" [attr.x2]="r.x2" [attr.y2]="r.y2" /> }
        @for (n of notes(); track n.id) { <g class="note" [class.sel]="s().sel()?.id === n.id" (pointerdown)="grabNote($event, n)" tabindex="0" role="button" [attr.aria-label]="'Nota: ' + n.text" (keydown)="noteKey($event, n)"><rect [attr.x]="n.x - 6" [attr.y]="n.y - 17" [attr.width]="n.text.length * 7.6 + 14" height="25" rx="5" /><text [attr.x]="n.x" [attr.y]="n.y">{{ n.text }}</text></g> }
        @for (d of devs(); track d.id) {
          <g class="dev" tabindex="0" role="button" [attr.data-id]="d.id" [attr.aria-label]="d.g.name + ', ' + SPEC[d.kind].label + (d.on ? '' : ', apagado')" [attr.transform]="'translate(' + d.x + ' ' + d.y + ')'" [class.sel]="s().sel()?.id === d.id" [class.off]="!d.on" [class.from]="from() === d.id" [class.ev]="s().mode() === 'sim' && s().ev()?.to === d.id" [class.bad]="s().mode() === 'sim' && s().ev()?.to === d.id && !!s().ev()?.drop"
            (pointerdown)="grab($event, d)" (keydown)="key($event, d)">
            <rect x="-27" y="-27" width="54" height="54" rx="13" /><path [attr.d]="ICONS[SPEC[d.kind].icon]" transform="translate(-18 -18) scale(.9)" />
            <text class="nm" y="43">{{ d.g.name }}</text>@if (ips()) { <text class="ip" y="58">{{ ip(d) }}</text> }
            @if (alert(d)) { <g class="al" transform="translate(24 -24)"><circle r="8" /><path d="M0 -4v4.500M0 3.600v.1" /></g> }
          </g>
        }
        @for (f of s().flies(); track f.id) { @if (pos(f); as p) { <g class="pk" [attr.transform]="'translate(' + p.x + ' ' + p.y + ')'" [style.color]="color(f.proto)"><rect x="-13" y="-9" width="26" height="18" rx="4" /><path d="M-11 -7l11 8 11-8" /><text y="-14">{{ f.proto }}</text></g> } }
      </g>
    </svg>
    @if (menu(); as m) {
      <div class="menu" [style.left.px]="m.x" [style.top.px]="m.y" role="menu" [attr.aria-label]="'Puertos de ' + m.d.g.name"><p>{{ m.d.g.name }}: elige el puerto</p>
        @for (p of m.ports; track p.n) { <button type="button" role="menuitem" [disabled]="p.busy" (click)="port(p.n)">{{ p.n }}@if (p.busy) { <span>ocupado</span> }</button> } @empty { <p class="no">No tiene puertos para este cable.</p> }
      </div>
    }
    <div class="zoom"><button type="button" (click)="zoom(1.25)" aria-label="Acercar" title="Acercar">+</button><button type="button" (click)="zoom(.8)" aria-label="Alejar" title="Alejar">−</button><button type="button" (click)="fit()" aria-label="Ver toda la topología" title="Ver todo"><svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg></button></div>
    @if (!devs().length) { <div class="empty"><p>El área de trabajo está vacía</p><span>Arrastra un equipo desde el panel, o tócalo y después toca aquí.</span></div> }
  `,
  styleUrl: './canvas.css',
})
export class Canvas {
  readonly s = input.required<Session>();
  readonly labels = input(true);
  readonly ips = input(false);
  readonly opened = output<void>();
  protected readonly SPEC = SPEC; protected readonly ICONS = ICONS; protected readonly RANGE = RANGE; protected readonly color = protoColor;
  private readonly svg = viewChild.required<ElementRef<SVGSVGElement>>('svg');
  protected readonly view = signal({ x: 0, y: 0, k: 1 });
  protected readonly tf = computed(() => { const v = this.view(); return `translate(${v.x} ${v.y}) scale(${v.k})`; });
  protected readonly mouse = signal<{ x: number; y: number } | null>(null);
  protected readonly menu = signal<{ d: Dev; x: number; y: number; ports: { n: string; busy: boolean }[] } | null>(null);
  protected readonly devs = computed(() => { this.s().v(); return [...this.s().net.devs.values()]; });
  protected readonly notes = computed(() => { this.s().v(); return [...this.s().net.notes]; });
  protected readonly from = computed(() => { const t = this.s().tool(); return t.t === 'cable' ? t.from?.d : t.t === 'ping' ? t.from : undefined; });
  protected readonly range = computed(() => { const d = this.s().selDev(); return d && d.on && !SPEC[d.kind].host && d.ifs.some(i => i.t === 'wlan' && i.wifi?.on !== false) ? d : null; });
  protected readonly rubber = computed(() => { this.s().v(); const d = this.s().dev(this.from()), m = this.mouse(); return d && m ? { x1: d.x, y1: d.y, x2: m.x, y2: m.y } : null; });
  protected readonly wires = computed<Wire[]>(() => {
    this.s().v(); const net = this.s().net, count = new Map<string, number>(), all = [...net.links, ...net.air];
    const pair = (l: Link) => [l.a.d, l.b.d].sort().join(), tot = new Map<string, number>(); for (const l of all) tot.set(pair(l), (tot.get(pair(l)) ?? 0) + 1);
    return all.map(l => {
      const A = net.devs.get(l.a.d)!, B = net.devs.get(l.b.d)!, k = pair(l), n = count.get(k) ?? 0; count.set(k, n + 1);
      const off = (n - (tot.get(k)! - 1) / 2) * 16 * (l.a.d < l.b.d ? 1 : -1), dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, ox = -uy * off, oy = ux * off;
      const x1 = A.x + ox, y1 = A.y + oy, x2 = B.x + ox, y2 = B.y + oy, mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      const end = (d: Dev, i: string, s: 1 | -1): Pt => { const f = net.ifn(d, i)!, r = Math.min(40 + Math.max(0, uy * s) * 46, L / 2.6), x = (s > 0 ? x1 : x2) + ux * r * s, y = (s > 0 ? y1 : y2) + uy * r * s, blk = f.rt?.blk.size && !f.rt.trunk ? true : !!f.rt?.blk.size && f.rt.blk.size >= Object.keys(d.g.vlans ?? {}).length; return { x, y, lx: x + ux * 26 * s, ly: y + uy * 26 * s + (Math.abs(uy) < .35 ? 15 : 8), st: !f.rt?.up ? 'down' : blk ? 'blk' : 'up', n: short(i) }; };
      return { l, x1, y1, x2, y2, d: l.c === 'serial' ? `M${x1} ${y1}L${mx - ux * 9 - uy * 8} ${my - uy * 9 + ux * 8}L${mx + ux * 9 + uy * 8} ${my + uy * 9 - ux * 8}L${x2} ${y2}` : `M${x1} ${y1}L${x2} ${y2}`, a: end(A, l.a.i, 1), b: end(B, l.b.i, -1), why: net.fault(l) };
    });
  });
  protected ip(d: Dev) { this.s().v(); const l = d.ifs.map(a4).filter(Boolean); return l.length ? l[0]!.a + '/' + l[0]!.len + (l.length > 1 ? ` +${l.length - 1}` : '') : ''; }
  protected alert(d: Dev) { this.s().v(); return d.on && d.ifs.some((i: Iface) => i.rt?.dup || i.rt?.errd); }
  protected pos(f: { from: string; to: string; k: number }) { const a = this.s().dev(f.from), b = this.s().dev(f.to); if (!a || !b) return null; const e = f.k < .5 ? 2 * f.k * f.k : 1 - (-2 * f.k + 2) ** 2 / 2; return { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e }; }

  // ---------- Puntero ----------
  /** Mientras nadie mueva la vista, la topología se reencuadra al cambiar el espacio disponible. */
  private auto = true;
  constructor() { const d = inject(DestroyRef); afterNextRender(() => { const o = new ResizeObserver(() => { if (this.auto) this.fit(); }); o.observe(this.svg().nativeElement); d.onDestroy(() => o.disconnect()); }); }
  private act: { k: 'pan' | 'dev' | 'note'; id?: string; ox: number; oy: number; moved: boolean; x0: number; y0: number } | null = null;
  private touches = new Map<number, { x: number; y: number }>(); private pinch = 0;
  private at(e: { clientX: number; clientY: number }) { const r = this.svg().nativeElement.getBoundingClientRect(), v = this.view(); return { x: (e.clientX - r.left - v.x) / v.k, y: (e.clientY - r.top - v.y) / v.k }; }
  protected down(e: PointerEvent) {
    this.menu.set(null); this.touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (this.touches.size === 2) { const [a, b] = [...this.touches.values()]; this.pinch = Math.hypot(a.x - b.x, a.y - b.y); this.act = null; return; }
    if (this.act || e.button > 1) return;
    const t = this.s().tool(), p = this.at(e);
    if (t.t === 'add') { this.s().add(t.kind, p.x, p.y); if (!e.shiftKey) this.s().tool.set({ t: 'select' }); return; }
    if (t.t === 'note') { this.newNote(p); return; }
    if (t.t === 'cable' || t.t === 'ping') { this.s().tool.set({ ...t, from: undefined }); }
    else this.s().sel.set(null);
    this.act = { k: 'pan', ox: e.clientX - this.view().x, oy: e.clientY - this.view().y, moved: false, x0: e.clientX, y0: e.clientY }; this.svg().nativeElement.setPointerCapture(e.pointerId);
  }
  protected grab(e: PointerEvent, d: Dev) {
    if (e.button) return; e.stopPropagation(); this.touches.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (this.touches.size > 1) return;
    if (this.use(d, e)) return;
    const p = this.at(e); this.s().sel.set({ k: 'dev', id: d.id });
    this.act = { k: 'dev', id: d.id, ox: p.x - d.x, oy: p.y - d.y, moved: false, x0: e.clientX, y0: e.clientY }; this.svg().nativeElement.setPointerCapture(e.pointerId);
    (e.currentTarget as SVGElement).focus({ preventScroll: true });
  }
  protected grabNote(e: PointerEvent, n: { id: string; x: number; y: number }) { e.stopPropagation(); if (this.s().tool().t === 'delete') { this.s().sel.set({ k: 'note', id: n.id }); this.s().remove(); return; } const p = this.at(e); this.s().sel.set({ k: 'note', id: n.id }); this.act = { k: 'note', id: n.id, ox: p.x - n.x, oy: p.y - n.y, moved: false, x0: e.clientX, y0: e.clientY }; this.svg().nativeElement.setPointerCapture(e.pointerId); }
  protected pick(e: PointerEvent, l: Link) { if (l.c === 'wifi' || this.s().tool().t === 'add') return; e.stopPropagation(); this.s().sel.set({ k: 'link', id: l.id }); if (this.s().tool().t === 'delete') this.s().remove(); }
  /** Aplica la herramienta activa a un equipo. Devuelve si había una. */
  private use(d: Dev, e: { clientX: number; clientY: number }): boolean {
    const s = this.s(), t = s.tool();
    if (t.t === 'delete') { s.sel.set({ k: 'dev', id: d.id }); s.remove(); return true; }
    if (t.t === 'ping') { if (!SPEC[d.kind].host && !SPEC[d.kind].ios && d.kind !== 'home') { s.say('Ese equipo no envía ni responde pings.', true); return true; } if (!t.from) s.tool.set({ t: 'ping', from: d.id }); else if (t.from !== d.id) { s.quickPing(t.from, d.id); s.tool.set({ t: 'select' }); } return true; }
    if (t.t !== 'cable') return false;
    if (t.from?.d === d.id) { s.tool.set({ ...t, from: undefined }); return true; }
    if (t.c === 'auto') { if (!t.from) s.tool.set({ ...t, from: { d: d.id } }); else { s.connect('auto', t.from, { d: d.id }); s.tool.set({ ...t, from: undefined }); } return true; }
    const r = this.svg().nativeElement.getBoundingClientRect(), m = CABLES[t.c].media;
    this.menu.set({ d, x: Math.min(e.clientX - r.left + 10, r.width - 250), y: Math.max(8, Math.min(e.clientY - r.top, r.height - 270)), ports: d.ifs.filter(i => mediaOf(d, i).includes(m)).map(i => ({ n: i.n, busy: !!s.net.linkAt(d.id, i.n) })) });
    return true;
  }
  protected port(n: string) {
    const m = this.menu(), s = this.s(), t = s.tool(); this.menu.set(null); if (!m || t.t !== 'cable') return;
    if (!t.from) { s.tool.set({ ...t, from: { d: m.d.id, i: n } }); return; }
    s.connect(t.c, t.from, { d: m.d.id, i: n }); s.tool.set({ ...t, from: undefined });
  }
  protected move(e: PointerEvent) {
    if (this.from()) this.mouse.set(this.at(e)); else if (this.mouse()) this.mouse.set(null);
    if (this.touches.has(e.pointerId)) this.touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (this.touches.size === 2) { const [a, b] = [...this.touches.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (this.pinch) this.zoomAt(d / this.pinch, (a.x + b.x) / 2, (a.y + b.y) / 2); this.pinch = d; return; }
    const a = this.act; if (!a) return;
    if (!a.moved && Math.hypot(e.clientX - a.x0, e.clientY - a.y0) < 4) return; a.moved = true;
    if (a.k === 'pan') { this.auto = false; this.view.update(v => ({ ...v, x: e.clientX - a.ox, y: e.clientY - a.oy })); return; }
    const p = this.at(e), o = a.k === 'dev' ? this.s().dev(a.id) : this.s().net.notes.find(n => n.id === a.id); if (!o) return;
    o.x = Math.round((p.x - a.ox) / 5) * 5; o.y = Math.round((p.y - a.oy) / 5) * 5; this.s().touch();
  }
  protected up(e: PointerEvent) { this.touches.delete(e.pointerId); this.pinch = 0; if (this.act?.moved && this.act.k === 'dev') { this.s().net.refresh(); this.s().touch(); } 
    // El lienzo captura el puntero, así que el doble toque se reconoce aquí. Funciona igual con ratón y con el dedo.
    const a = this.act, now = e.timeStamp; this.act = null;
    if (!a || a.moved || a.k === 'pan') { this.tap = null; return; }
    if (this.tap?.id !== a.id || now - this.tap!.t > 400) { this.tap = { id: a.id!, t: now }; return; }
    this.tap = null;
    if (a.k === 'dev') { this.s().openTerm(a.id!); this.opened.emit(); } else { const n = this.s().net.notes.find(o => o.id === a.id); if (n) this.editNote(n); }
  }
  private tap: { id: string; t: number } | null = null;
  protected drop(e: DragEvent) { e.preventDefault(); const k = e.dataTransfer?.getData('text/plain') as Kind; if (!Object.hasOwn(SPEC, k)) return; const p = this.at(e); this.s().add(k, p.x, p.y); }

  // ---------- Teclado y notas ----------
  protected key(e: KeyboardEvent, d: Dev) {
    const m: Record<string, [number, number]> = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] };
    if (m[e.key]) { e.preventDefault(); d.x += m[e.key][0]; d.y += m[e.key][1]; this.s().net.refresh(); this.s().touch(); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const r = (e.currentTarget as SVGElement).getBoundingClientRect(); if (!this.use(d, { clientX: r.right, clientY: r.top })) { if (this.s().sel()?.id === d.id) { this.s().openTerm(d.id); this.opened.emit(); } else this.s().sel.set({ k: 'dev', id: d.id }); } }
  }
  @HostListener('document:keydown', ['$event']) protected global(e: KeyboardEvent) {
    const t = e.target as HTMLElement; if (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.closest('dialog')) return;
    if (e.key === 'Escape') { this.menu.set(null); this.mouse.set(null); this.s().tool.set({ t: 'select' }); }
    else if ((e.key === 'Delete' || e.key === 'Backspace') && this.s().sel()) { e.preventDefault(); this.s().remove(); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) this.s().redo(); else this.s().undo(); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); this.s().redo(); }
  }
  private newNote(p: { x: number; y: number }) { this.s().tool.set({ t: 'select' }); const text = prompt('Texto de la nota:')?.trim().slice(0, 80); if (!text) return; const n = this.s().net; n.notes.push({ id: 'n' + n.seq++, x: p.x, y: p.y, text }); this.s().touch(); }
  protected editNote(n: { id: string; text: string }) { const x = prompt('Texto de la nota:', n.text)?.trim().slice(0, 80); if (x) { this.s().net.notes.find(o => o.id === n.id)!.text = x; this.s().touch(); } }
  protected noteKey(e: KeyboardEvent, n: { id: string; text: string }) { if (e.key === 'Enter') this.editNote(n); if (e.key === ' ') { e.preventDefault(); this.s().sel.set({ k: 'note', id: n.id }); } }

  // ---------- Vista ----------
  protected wheel(e: WheelEvent) { e.preventDefault(); this.zoomAt(Math.exp(-e.deltaY * .0015), e.clientX, e.clientY); }
  private zoomAt(f: number, cx: number, cy: number) { this.auto = false; const r = this.svg().nativeElement.getBoundingClientRect(), x = cx - r.left, y = cy - r.top; this.view.update(v => { const k = Math.min(3, Math.max(.25, v.k * f)), q = k / v.k; return { k, x: x - (x - v.x) * q, y: y - (y - v.y) * q }; }); }
  protected zoom(f: number) { const r = this.svg().nativeElement.getBoundingClientRect(); this.zoomAt(f, r.left + r.width / 2, r.top + r.height / 2); }
  /** Encuadra toda la topología. */
  fit() {
    this.auto = this.s().net.devs.size > 2; // con pocos equipos, el usuario recién está armando la red
    const l = [...this.s().net.devs.values()], r = this.svg().nativeElement.getBoundingClientRect(); if (!l.length || !r.width) { this.view.set({ x: 0, y: 0, k: 1 }); return; }
    const x = l.map(d => d.x), y = l.map(d => d.y), a = Math.min(...x) - 60, b = Math.max(...x) + 60, c = Math.min(...y) - 50, d = Math.max(...y) + 75, k = Math.min(1.35, r.width / (b - a), r.height / (d - c));
    this.view.set({ k, x: (r.width - (a + b) * k) / 2, y: (r.height - (c + d) * k) / 2 });
  }
  center() { const r = this.svg().nativeElement.getBoundingClientRect(), v = this.view(), n = this.s().net.devs.size; return { x: (r.width / 2 - v.x) / v.k + (n % 5) * 30 - 60, y: (r.height / 2 - v.y) / v.k + (n % 4) * 30 - 45 }; }
}
