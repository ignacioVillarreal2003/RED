import { Component, computed, signal } from '@angular/core';

interface Row { h: string; ip: string; p: number; pub: number }
/** Tabla de traducción de un router doméstico. */
@Component({
  selector: 'lab-nat',
  template: `<div class="lab"><div class="row"><button class="btn" type="button" [disabled]="rows().length > 5" (click)="out('Portátil', '192.168.0.10')">La portátil abre una página</button><button class="btn" type="button" [disabled]="rows().length > 5" (click)="out('Teléfono', '192.168.0.11')">El teléfono abre una página</button><button class="btn" type="button" [disabled]="!rows().length" (click)="reply()">Llega una respuesta</button><button class="btn" type="button" (click)="attack()">Llega algo que nadie pidió</button></div>
    <div class="tw"><table class="t"><thead><tr><th>Adentro</th><th>Afuera se ve como</th></tr></thead><tbody>@for (r of rows(); track r.pub) { <tr [class.on]="hit() === r.pub"><td>{{ r.h }}<br><span class="num">{{ r.ip }}:{{ r.p }}</span></td><td class="num">203.0.113.25:{{ r.pub }}</td></tr> } @empty { <tr><td colspan="2">Sin conexiones abiertas.</td></tr> }</tbody></table></div>
    <p class="say" aria-live="polite">{{ msg() }}</p></div>`,
  styles: `.tw{margin:1rem 0 0}.on td{background:var(--tint);color:var(--acc);font-weight:650}td{font-size:.97rem}`,
})
export class NatLab {
  protected readonly rows = signal<Row[]>([]);
  protected readonly hit = signal(0);
  protected readonly msg = signal('La dirección pública de esta casa es 203.0.113.25. Abre conexiones desde adentro y observa qué anota el router.');
  private k = 0;
  protected out(h: string, ip: string) {
    const r = { h, ip, p: 51000 + this.k * 37, pub: 40001 + this.k++ };
    this.rows.update(a => [...a, r]); this.hit.set(r.pub);
    this.msg.set(`El router anota la conexión y la envía con su propia dirección y el puerto ${r.pub}. El sitio nunca ve la dirección ${ip}.`);
  }
  protected reply() { const a = this.rows(), r = a[(a.findIndex(x => x.pub === this.hit()) + 1) % a.length]; this.hit.set(r.pub); this.msg.set(`Llega una respuesta al puerto ${r.pub}. La tabla dice que pertenece a ${r.h}, en ${r.ip}, y allí la entrega.`); }
  protected attack() { this.hit.set(0); this.msg.set('Llega un intento de conexión al puerto 23. No hay ninguna línea que lo mencione, así que el router no sabe a quién entregarlo y lo descarta.'); }
}
