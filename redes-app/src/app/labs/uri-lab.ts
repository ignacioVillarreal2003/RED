import { Component, computed, signal } from '@angular/core';

const E = ['https://www.example.com/author/book.html#page155', 'sftp://sftp.example.com', 'https://tienda.example:8443/buscar?q=cable', 'mailto:recipient@cisco.com', 'https://www.banco.example@sitio-falso.example/entrar', 'urn:isbn:9780131103627'];
const PORT: Record<string, number> = { http: 80, https: 443, ftp: 21, sftp: 22, ssh: 22, telnet: 23 };
interface P { n: string; v: string; d: string; bad?: boolean }
/** Separa una URI en sus partes. */
@Component({
  selector: 'lab-uri',
  template: `<div class="lab"><label class="field"><span>Escribe una URI</span><input class="num" type="text" autocomplete="off" spellcheck="false" [value]="v()" (input)="v.set($any($event.target).value)"></label>
    <div class="row" role="group" aria-label="Ejemplos">@for (e of E; track e; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="v() === e" (click)="v.set(e)">{{ N[i] }}</button> }</div>
    <dl>@for (p of r().p; track p.n) { <div [class.bad]="p.bad"><dt>{{ p.n }}</dt><dd class="num">{{ p.v }}</dd><dd class="d">{{ p.d }}</dd></div> }</dl>
    <p class="say" aria-live="polite"><strong [class.bad]="r().bad">{{ r().t }}</strong> {{ r().d }}</p></div>`,
  styles: `input{width:100%}.row{margin-top:.9rem}dl{display:grid;gap:.4rem;margin:1.1rem 0!important}dl div{display:grid;grid-template-columns:7.5rem minmax(0,1fr) minmax(0,1.2fr);gap:.1rem .9rem;align-items:center;background:var(--bg);border:2px solid var(--line);border-radius:10px;padding:.5rem .9rem}dt{margin:0!important;font-size:.96rem}dd{margin:0!important;overflow-wrap:anywhere;font-weight:650}dd.num{color:var(--acc)}.d{font-weight:400;font-size:.92rem;color:var(--ink-2)}dl .bad{border-color:var(--bad)}dl .bad dd.num,.say .bad{color:var(--bad)}@media(max-width:620px){dl div{grid-template-columns:minmax(0,1fr)}}`,
})
export class UriLab {
  protected readonly E = E; protected readonly N = ['La del curso', 'Un servidor SFTP', 'Con puerto y búsqueda', 'Un correo', 'Una trampa', 'Una URN'];
  protected readonly v = signal(E[0]);
  protected readonly r = computed<{ p: P[]; t: string; d: string; bad?: boolean }>(() => {
    const m = /^([a-z][a-z0-9+.-]*):(?:\/\/([^/?#]*))?([^?#]*)(\?[^#]*)?(#.*)?$/i.exec(this.v().trim());
    if (!m || (m[2] === undefined && !m[3])) return { p: [], t: 'Falta algo.', d: 'Una URI empieza con un esquema y dos puntos, como https:. El navegador suele agregarlo por ti.', bad: true };
    const [, sch, auth, path, q, f] = m, s = sch.toLowerCase(), p: P[] = [{ n: 'Esquema', v: s, d: s === 'urn' ? 'Indica que es un nombre, no una ubicación' : 'Con qué protocolo o programa se abre' }];
    if (auth !== undefined) {
      const at = auth.lastIndexOf('@'), rest = auth.slice(at + 1), pm = /:(\d+)$/.exec(rest), host = pm ? rest.slice(0, -pm[0].length) : rest;
      if (at >= 0) p.push({ n: 'Usuario', v: auth.slice(0, at), d: 'No es el sitio. Todo lo que está antes de @ es un nombre de usuario', bad: true });
      if (!host) return { p, t: 'Falta el nombre de host.', d: 'Va después de las dos barras.', bad: true };
      p.push({ n: 'Host', v: host, d: 'El servidor. DNS traduce este nombre' });
      const def = PORT[s];
      if (pm) p.push({ n: 'Puerto', v: pm[1], d: +pm[1] < 1 || +pm[1] > 65535 ? 'No existe: el máximo es 65 535' : 'Escrito a mano', bad: +pm[1] < 1 || +pm[1] > 65535 }); else if (def) p.push({ n: 'Puerto', v: '' + def, d: 'No está escrito: es el habitual del esquema' });
      if (path) p.push({ n: 'Ruta', v: path, d: 'Qué recurso se pide a ese servidor' });
      if (q) p.push({ n: 'Consulta', v: q, d: 'Datos adicionales para el servidor' });
      if (f) p.push({ n: 'Fragmento', v: f, d: 'Lo usa el navegador. No se envía' });
      if (at >= 0) return { p, t: 'Cuidado: el sitio es ' + host + '.', d: 'Lo que parece el nombre de un sitio conocido, antes de la @, no decide adónde vas. Es un truco usado en estafas.', bad: true };
      if (p.some(x => x.bad)) return { p, t: 'Ese puerto no es válido.', d: 'El navegador no podrá abrirla.', bad: true };
      return { p, t: 'Es una URL.', d: 'Dice qué recurso es, dónde está y cómo llegar.' };
    }
    p.push({ n: s === 'mailto' ? 'Buzón' : 'Nombre', v: path, d: s === 'mailto' ? 'A quién se dirige el correo' : 'Lo que se identifica' });
    if (q) p.push({ n: 'Consulta', v: q, d: 'Datos adicionales' });
    if (f) p.push({ n: 'Fragmento', v: f, d: 'Una parte del recurso' });
    return s === 'urn' ? { p, t: 'Es una URN.', d: 'Identifica un libro por su ISBN, pero no dice dónde conseguirlo.' } : { p, t: 'Es una URI sin servidor.', d: 'No lleva las dos barras porque no apunta a un host.' };
  });
}
