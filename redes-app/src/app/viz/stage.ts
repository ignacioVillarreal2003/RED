import { AmbientLight, BoxGeometry, BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, ConeGeometry, Curve, CurvePath, CylinderGeometry, DirectionalLight, DoubleSide, Group, HemisphereLight, InstancedMesh, LineCurve3, Material, Mesh, MeshStandardMaterial, Object3D, PCFShadowMap, PerspectiveCamera, PlaneGeometry, Raycaster, Scene, ShadowMaterial, SphereGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector2, Vector3, WebGLRenderer } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Palette, Tone, clamp } from './viz';

export type P3 = [x: number, y: number, z: number];
export type DevKind = 'router' | 'switch' | 'server' | 'pc' | 'laptop' | 'phone' | 'cloud' | 'ap' | 'house' | 'home';
export interface Dev { g: Group; body: Mesh; leds: Mesh[]; tag: Tag; tint(t?: Tone): void }
export interface Tag { set(text: string, tone?: Tone): void; show(on: boolean): void; at: Object3D; off: Vector3 }
export interface Path { at(u: number): Vector3; mesh: Mesh; tint(t: Tone, a?: number): void; len: number }
export interface Grid { set(i: number, p: P3, scale: P3, tone: Tone): void; done(): void; mesh: InstancedMesh }
interface Opt { a?: number; glow?: number; part?: string; to?: Object3D; flat?: boolean }

/** Escena en tres dimensiones con piezas listas para armar redes. Los colores salen de la paleta del sitio y cambian con el tema. */
export class Stage {
  readonly scene = new Scene();
  readonly root = new Group();
  private readonly cam = new PerspectiveCamera(34, 1, .1, 400);
  private readonly gl: WebGLRenderer;
  private readonly mats = new Map<string, { m: MeshStandardMaterial; tone: Tone; glow: number }>();
  private readonly grids: { g: InstancedMesh; tones: Tone[] }[] = [];
  private tags: { el: HTMLElement; at: Object3D; off: Vector3; on: boolean; text: string; half: number }[] = [];
  private readonly ground: Mesh;
  private readonly sun = new DirectionalLight('#fff', 2.1);
  private az = 0; private el = 0; private dist = 10; private zoom = 1;
  private azT = 0; private elT = 0; private zoomT = 1;
  look = new Vector3();
  w = 1; h = 1;

  constructor(private readonly canvas: HTMLCanvasElement, private readonly layer: HTMLElement, private pal: Palette) {
    this.gl = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
    this.gl.outputColorSpace = SRGBColorSpace;
    this.gl.shadowMap.enabled = true; this.gl.shadowMap.type = PCFShadowMap;
    this.sun.position.set(6, 14, 9); this.sun.castShadow = true; this.sun.shadow.mapSize.set(1024, 1024); this.sun.shadow.radius = 5; this.sun.shadow.bias = -.0006;
    Object.assign(this.sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 50 });
    const sm = new ShadowMaterial({ opacity: .16 });
    this.ground = new Mesh(new PlaneGeometry(80, 80), sm); this.ground.rotation.x = -Math.PI / 2; this.ground.receiveShadow = true; this.ground.position.y = -.01;
    this.scene.add(new HemisphereLight('#fff', '#8fa0ad', 1.5), new AmbientLight('#fff', .5), this.sun, this.ground, this.root);
  }

  // ---------- Cámara ----------
  view(cam: [number, number, number], look: P3 = [0, 0, 0]) { this.az = this.azT = (cam[0] * Math.PI) / 180; this.el = this.elT = (cam[1] * Math.PI) / 180; this.dist = cam[2]; this.zoom = this.zoomT = 1; this.look.set(...look); }
  turn(dx: number, dy: number) { this.azT -= dx; this.elT = clamp(this.elT + dy, -.15, 1.5); }
  near(f: number) { this.zoomT = clamp(this.zoomT * f, .35, 1.6); }
  floor(on: boolean) { this.ground.visible = on; }
  size(w: number, h: number) { this.w = w; this.h = h; this.tags.forEach(t => { t.half = 0; }); this.gl.setPixelRatio(Math.min(devicePixelRatio, 2)); this.gl.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }

  render(dt: number) {
    const k = 1 - Math.exp(-dt * 9);
    this.az += (this.azT - this.az) * k; this.el += (this.elT - this.el) * k; this.zoom += (this.zoomT - this.zoom) * k;
    // En pantallas angostas la cámara se aleja para que entre todo el ancho.
    const d = this.dist * this.zoom * Math.max(.92, 1.6 / this.cam.aspect), c = Math.cos(this.el);
    this.cam.position.set(this.look.x + d * Math.sin(this.az) * c, this.look.y + d * Math.sin(this.el), this.look.z + d * Math.cos(this.az) * c); this.cam.lookAt(this.look);
    this.gl.render(this.scene, this.cam);
    const v = new Vector3();
    for (const t of this.tags) {
      t.at.getWorldPosition(v).add(t.off); let on = t.on && !!t.text;
      for (let o: Object3D | null = t.at; o && on; o = o.parent) on = o.visible;
      v.project(this.cam); on &&= v.z < 1;
      t.el.style.visibility = on ? 'visible' : 'hidden';
      if (on && !t.half) t.half = t.el.offsetWidth / 2;
      if (on) t.el.style.transform = `translate(-50%,-50%) translate(${clamp(((v.x + 1) / 2) * this.w, t.half + 2, this.w - t.half - 2)}px,${((1 - v.y) / 2) * this.h}px)`;
    }
  }
  /** Dirección hacia la cámara, para ocultar lo que queda detrás de una esfera. */
  facing(p: Vector3) { return p.clone().normalize().dot(this.cam.position.clone().sub(this.look).normalize()); }

  hit(px: number, py: number): string {
    const r = new Raycaster(); r.setFromCamera(new Vector2((px / this.w) * 2 - 1, 1 - (py / this.h) * 2), this.cam);
    for (const h of r.intersectObjects(this.root.children, true)) for (let o: Object3D | null = h.object; o; o = o.parent) { if (!o.visible) break; if (o.userData['part']) return o.userData['part']; }
    return '';
  }

  // ---------- Color ----------
  theme(p: Palette) {
    this.pal = p;
    for (const x of this.mats.values()) { x.m.color.set(p[x.tone]); x.m.emissive.set(x.glow ? p[x.tone] : '#000'); }
    for (const { g, tones } of this.grids) { tones.forEach((t, i) => g.setColorAt(i, new Color(p[t]))); if (g.instanceColor) g.instanceColor.needsUpdate = true; }
  }
  mat(tone: Tone, a = 1, glow = 0): MeshStandardMaterial {
    const key = `${tone}|${a}|${glow}`; let x = this.mats.get(key);
    if (!x) { x = { m: new MeshStandardMaterial({ color: this.pal[tone], roughness: .62, metalness: .04, transparent: a < 1, opacity: a, depthWrite: a >= 1, side: a < 1 ? DoubleSide : 0, emissive: glow ? this.pal[tone] : '#000', emissiveIntensity: glow }), tone, glow }; this.mats.set(key, x); }
    return x.m;
  }
  tint(m: Mesh, tone: Tone, a = 1, glow = 0) { const n = this.mat(tone, a, glow); if (m.material !== n) { m.material = n; m.castShadow = a >= 1; } }

  // ---------- Piezas ----------
  private put(g: BufferGeometry, tone: Tone, p: P3, o: Opt = {}): Mesh {
    const m = new Mesh(g, this.mat(tone, o.a, o.glow)); m.position.set(...p); m.castShadow = (o.a ?? 1) >= 1 && !o.flat; m.receiveShadow = !o.flat; if (o.part) m.userData['part'] = o.part; (o.to ?? this.root).add(m); return m;
  }
  group(p: P3 = [0, 0, 0], to: Object3D = this.root, part = '') { const g = new Group(); g.position.set(...p); if (part) g.userData['part'] = part; to.add(g); return g; }
  box(s: P3, tone: Tone, p: P3 = [0, 0, 0], o: Opt & { r?: number } = {}) { const r = Math.min(o.r ?? .06, Math.min(...s) / 2.05); return this.put(r > .004 ? new RoundedBoxGeometry(...s, 3, r) : new BoxGeometry(...s), tone, p, o); }
  ball(r: number, tone: Tone, p: P3 = [0, 0, 0], o: Opt = {}) { return this.put(new SphereGeometry(r, 40, 28), tone, p, o); }
  cyl(r: number, h: number, tone: Tone, p: P3 = [0, 0, 0], o: Opt & { r2?: number; open?: boolean; arc?: number } = {}) { return this.put(new CylinderGeometry(r, o.r2 ?? r, h, 48, 1, o.open, 0, o.arc ?? Math.PI * 2), tone, p, o); }
  ring(r: number, t: number, tone: Tone, p: P3 = [0, 0, 0], o: Opt = {}) { const m = this.put(new TorusGeometry(r, t, 10, 64), tone, p, o); m.rotation.x = Math.PI / 2; return m; }
  cone(r: number, h: number, tone: Tone, p: P3 = [0, 0, 0], o: Opt & { n?: number } = {}) { return this.put(new ConeGeometry(r, h, o.n ?? 32), tone, p, o); }

  /** Recorrido con su cable. `bend` lo curva entre los puntos. */
  path(pts: P3[], tone: Tone = 'line', o: Opt & { r?: number; bend?: boolean; seg?: number } = {}): Path {
    const v = pts.map(p => new Vector3(...p)); let c: Curve<Vector3>;
    if (o.bend) c = new CatmullRomCurve3(v, false, 'centripetal'); else { const cp = new CurvePath<Vector3>(); for (let i = 1; i < v.length; i++) cp.add(new LineCurve3(v[i - 1], v[i])); c = cp; }
    c.arcLengthDivisions = Math.max(200, pts.length * 8);
    const mesh = this.put(new TubeGeometry(c, o.seg ?? (o.bend ? 80 : Math.max(2, (pts.length - 1) * 16)), o.r ?? .035, 8), tone, [0, 0, 0], o);
    return { mesh, len: c.getLength(), at: u => c.getPointAt(clamp(u)), tint: (t, a = 1) => this.tint(mesh, t, a) };
  }
  pkt(tone: Tone, size = .3, to?: Object3D) { const m = this.box([size, size * .7, size * .7], tone, [0, 0, 0], { r: .05, glow: .35, to }); m.visible = false; return m; }
  /** Ubica un paquete en un recorrido. Fuera de 0 a 1 no se ve. */
  go(m: Object3D, p: Path, u: number, up = .16) { m.visible = u >= 0 && u <= 1; if (m.visible) { m.position.copy(p.at(u)); m.position.y += up; } }

  tag(text: string, at: Object3D | P3, up = .5, tone?: Tone): Tag {
    let o: Object3D; if (Array.isArray(at)) { o = new Object3D(); o.position.set(...at); this.root.add(o); } else o = at;
    const el = document.createElement('span'); this.layer.append(el); const t = { el, at: o, off: new Vector3(0, up, 0), on: true, text: '', half: 0 }; this.tags.push(t);
    const set = (s: string, c?: Tone) => { if (t.text !== s) { t.text = s; el.textContent = s; t.half = 0; } el.style.color = c ? `var(--${c})` : ''; }; set(text, tone);
    return { set, show: on => { t.on = on; }, at: o, off: t.off };
  }

  /** Muchos bloques iguales, dibujados de una sola vez. */
  grid(n: number, size: P3 = [1, 1, 1]): Grid {
    const m = new InstancedMesh(new RoundedBoxGeometry(...size, 2, Math.min(...size) * .12), new MeshStandardMaterial({ roughness: .62 }), n), tones: Tone[] = Array(n).fill('body'), d = new Object3D(), c = new Color();
    m.castShadow = m.receiveShadow = true; m.frustumCulled = false; this.root.add(m); this.grids.push({ g: m, tones });
    return { mesh: m, set: (i, p, s, t) => { d.position.set(...p); d.scale.set(...s); d.updateMatrix(); m.setMatrixAt(i, d.matrix); tones[i] = t; m.setColorAt(i, c.set(this.pal[t])); }, done: () => { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } };
  }
  /** Superficie que se deforma: `f(i, j)` da la posición de cada vértice. */
  surface(nu: number, nv: number, tone: Tone, a: number) {
    const g = new BufferGeometry(), pos = new Float32Array((nu + 1) * (nv + 1) * 3), ix: number[] = [];
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const q = i * (nv + 1) + j; ix.push(q, q + 1, q + nv + 1, q + 1, q + nv + 2, q + nv + 1); }
    g.setAttribute('position', new BufferAttribute(pos, 3)); g.setIndex(ix); const mesh = this.put(g, tone, [0, 0, 0], { a, flat: true }); mesh.frustumCulled = false;
    return { mesh, set: (f: (i: number, j: number) => P3) => { for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) pos.set(f(i, j), (i * (nv + 1) + j) * 3); g.attributes['position'].needsUpdate = true; g.computeVertexNormals(); } };
  }

  dev(kind: DevKind, p: P3, name = '', o: { part?: string; s?: number; up?: number; turn?: number } = {}): Dev {
    const g = this.group(p, this.root, o.part); g.scale.setScalar(o.s ?? 1); if (o.turn) g.rotation.y = o.turn;
    const to = g, leds: Mesh[] = []; let body: Mesh, top = 1;
    const led = (x: number, y: number, z: number) => leds.push(this.box([.05, .05, .03], 'ok', [x, y, z], { to, glow: .8, r: 0, flat: true }));
    switch (kind) {
      case 'router': body = this.cyl(.62, .34, 'body', [0, .17, 0], { to }); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2, q = this.group([0, .35, 0], g); q.rotation.y = a; this.box([.26, .02, .05], 'acc', [.3, 0, 0], { to: q, r: 0, flat: true }); const c = this.cone(.08, .13, 'acc', [i % 2 ? .19 : .46, 0, 0], { to: q, n: 3, flat: true }); c.rotation.z = i % 2 ? Math.PI / 2 : -Math.PI / 2; c.scale.z = .3; } top = .75; break;
      case 'switch': body = this.box([1.7, .3, .8], 'body', [0, .15, 0], { to }); for (let i = 0; i < 8; i++) { this.box([.13, .11, .03], 'ink-2', [-.68 + i * .17, .14, .4], { to, r: 0, flat: true }); led(-.68 + i * .17, .24, .4); } top = .65; break;
      case 'server': body = this.box([.62, 1.3, .9], 'body', [0, .65, 0], { to }); for (let i = 0; i < 5; i++) this.box([.46, .1, .02], 'body-2', [0, .35 + i * .19, .45], { to, r: 0, flat: true }); led(-.18, .16, .45); led(-.08, .16, .45); top = 1.6; break;
      case 'pc': body = this.box([1.05, .68, .07], 'body', [0, .72, 0], { to }); this.box([.93, .56, .02], 'acc', [0, .72, .04], { to, r: 0, flat: true, a: .55 }); this.box([.1, .3, .06], 'body-2', [0, .25, -.02], { to, r: .02 }); this.box([.5, .05, .32], 'body-2', [0, .03, 0], { to, r: .02 }); top = 1.35; break;
      case 'laptop': { body = this.box([.95, .06, .65], 'body', [0, .04, .1], { to }); const q = this.group([0, .06, -.22], g); q.rotation.x = -.28; this.box([.95, .62, .04], 'body', [0, .31, 0], { to: q }); this.box([.83, .5, .02], 'acc', [0, .31, .02], { to: q, r: 0, flat: true, a: .55 }); top = 1; break; }
      case 'phone': body = this.box([.36, .7, .05], 'body', [0, .4, 0], { to, r: .024 }); this.box([.3, .58, .02], 'acc', [0, .4, .025], { to, r: 0, flat: true, a: .55 }); top = 1; break;
      case 'cloud': body = this.ball(.55, 'body', [0, .6, 0], { to }); for (const [x, y, z, r] of [[-.55, .45, 0, .4], [.55, .45, .05, .42], [.2, .5, .3, .4], [-.2, .42, -.3, .4]]) this.ball(r, 'body', [x, y, z], { to }); top = 1.4; break;
      case 'ap': body = this.cyl(.5, .12, 'body', [0, .06, 0], { to, r2: .56 }); this.ring(.28, .02, 'acc', [0, .125, 0], { to, flat: true }); top = .5; break;
      case 'house': { body = this.box([1, .7, 1], 'body', [0, .35, 0], { to, r: .02 }); const c = this.cone(.85, .5, 'body-2', [0, .95, 0], { to, n: 4 }); c.rotation.y = Math.PI / 4; this.box([.2, .4, .02], 'body-2', [0, .2, .5], { to, r: 0, flat: true }); top = 1.5; break; }
      case 'home': body = this.box([1.1, .16, .7], 'body', [0, .1, 0], { to }); for (const x of [-.45, .45]) this.cyl(.03, .7, 'body-2', [x, .45, -.3], { to }); led(-.1, .19, .3); led(0, .19, .3); led(.1, .19, .3); top = 1.1; break;
    }
    return { g, body, leds, tag: this.tag(name, g, (o.up ?? top) * (o.s ?? 1)), tint: t => this.tint(body, t ?? 'body') };
  }

  /** Vacía la escena para volver a armarla. */
  clear() {
    this.root.traverse(o => { if (o instanceof Mesh) o.geometry.dispose(); if (o instanceof InstancedMesh) { (o.material as Material).dispose(); o.dispose(); } });
    this.root.clear(); this.root.rotation.set(0, 0, 0); this.root.quaternion.identity(); this.grids.length = 0; this.tags.forEach(t => t.el.remove()); this.tags = [];
  }
  destroy() { this.clear(); this.mats.forEach(x => x.m.dispose()); this.gl.dispose(); this.gl.forceContextLoss(); }
}
