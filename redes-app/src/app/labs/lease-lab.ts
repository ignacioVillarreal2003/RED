import { Component, computed, signal } from '@angular/core';

/** ipconfig /release y /renew, con el servidor DHCP encendido o apagado. */
@Component({
  selector: 'lab-lease',
  template: `<div class="lab"><label class="check"><input type="checkbox" [checked]="srv()" (change)="srv.set(!srv())">El servidor DHCP funciona</label>
    <div class="row"><button class="btn num" type="button" (click)="release()">ipconfig /release</button><button class="btn num" type="button" (click)="renew()">ipconfig /renew</button></div>
    <dl><div><dt>Dirección IPv4</dt><dd class="num" [class.bad]="ip() !== G">{{ ip() || '(ninguna)' }}</dd></div><div><dt>Puerta de enlace</dt><dd class="num" [class.bad]="ip() !== G">{{ ip() === G ? '10.10.10.1' : '(ninguna)' }}</dd></div><div><dt>¿Puede navegar?</dt><dd [class]="ip() === G ? 'ok' : 'bad'">{{ ip() === G ? 'Sí' : 'No' }}</dd></div></dl>
    <p class="say" aria-live="polite"><strong [class.bad]="ip() !== G">{{ m()[0] }}</strong> {{ m()[1] }}</p></div>`,
  styles: `.row{margin-top:.9rem}dl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.6rem;margin:1.1rem 0!important}dl div{background:var(--bg);border-radius:10px;padding:.7rem .9rem;min-width:0}dt{margin:0!important;font-weight:400!important;font-size:.92rem;color:var(--ink-2)}dd{margin:0!important;font-weight:650;overflow-wrap:anywhere}.ok{color:var(--ok)}.bad{color:var(--bad)}@media(max-width:560px){dl{grid-template-columns:minmax(0,1fr)}}`,
})
export class LeaseLab {
  protected readonly G = '10.10.10.130';
  protected readonly srv = signal(true);
  protected readonly ip = signal(this.G);
  private readonly last = signal('');
  protected release() { this.last.set(this.ip() ? 'rel' : 'none'); this.ip.set(''); }
  protected renew() { this.last.set(this.srv() ? 'ok' : this.ip() === this.G ? 'keep' : 'fail'); if (this.srv()) this.ip.set(this.G); else if (this.ip() !== this.G) this.ip.set('169.254.18.7'); }
  protected readonly m = computed(() => (({
    rel: ['Devolviste la dirección.', 'Desde este momento no tienes red. Si lo haces en un equipo al que entraste a distancia, te quedas afuera.'],
    none: ['No había nada que liberar.', 'El equipo ya estaba sin dirección.'],
    ok: ['El servidor entregó una configuración.', 'Suele ser la misma dirección de antes, porque el servidor la recuerda. Lo importante es que los datos están actualizados.'],
    keep: ['Nadie contestó, pero la dirección sigue siendo válida.', 'El comando muestra un error. El equipo conserva lo que tenía hasta que venza el arrendamiento.'],
    fail: ['Nadie contestó.', 'Windows se asignó una dirección 169.254. Mira la luz de enlace y, si está encendida, revisa el servidor DHCP.'],
  }) as Record<string, string[]>)[this.last()] ?? ['El equipo tiene una dirección.', 'Libérala, renuévala y prueba también con el servidor apagado.']);
}
