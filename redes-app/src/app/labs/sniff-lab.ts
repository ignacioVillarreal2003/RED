import { Component, computed, signal } from '@angular/core';

/** Qué ve cada intermediario según las protecciones activas. */
@Component({
  selector: 'lab-sniff',
  template: `<div class="lab"><div class="row"><label class="check"><input type="checkbox" [checked]="w()" (change)="w.set(!w())">El Wi-Fi usa WPA2 o WPA3</label><label class="check"><input type="checkbox" [checked]="h()" (change)="h.set(!h())">El sitio usa HTTPS</label><label class="check"><input type="checkbox" [checked]="v()" (change)="v.set(!v())">Usas una VPN</label></div>
    <table class="t"><thead><tr><th>Quién mira</th><th>Qué puede ver</th></tr></thead><tbody>@for (r of rows(); track r[0]) { <tr><th>{{ r[0] }}</th><td [class.bad]="r[2] === 2" [class.ok]="r[2] === 0">{{ r[1] }}</td></tr> }</tbody></table>
    <p class="say" aria-live="polite">{{ msg() }}</p></div>`,
  styles: `table{margin-top:.8rem}td{font-weight:600}`,
})
export class SniffLab {
  protected readonly w = signal(false);
  protected readonly h = signal(false);
  protected readonly v = signal(false);
  protected readonly rows = computed<[string, string, number][]>(() => {
    const T: [string, number] = ['Todo: páginas, textos y contraseñas', 2], S: [string, number] = ['A qué sitio entras, no lo que haces allí', 1], V: [string, number] = ['Solo que usas una VPN', 0], N: [string, number] = ['Solo que hay tráfico', 0];
    const net = this.v() ? V : this.h() ? S : T;
    return [['Alguien cerca, sin la clave del Wi-Fi', ...(this.w() ? N : net)], ['Quien administra el Wi-Fi', ...net], ['El proveedor de Internet', ...net], ['Quien opera la VPN', ...(this.v() ? (this.h() ? S : T) : (['No participa', 0] as [string, number]))], ['El sitio que visitas', 'Todo lo que le envías', 1]];
  });
  protected readonly msg = computed(() => (!this.w() && !this.h() && !this.v() ? 'Sin ninguna protección, cualquiera en el camino puede leer todo. Era lo habitual en la Web de hace dos décadas.' : this.v() && !this.h() ? 'La VPN tapa el tramo del café, pero quien la opera ahora lo ve todo. No reemplaza a HTTPS.' : this.h() && this.v() ? 'Nadie ve el contenido. La confianza está repartida: la VPN sabe adónde vas, y los demás no.' : this.h() ? 'HTTPS protege el contenido de extremo a extremo. Lo que queda a la vista es el nombre del sitio.' : 'WPA protege solo el tramo de radio. A partir del router, el contenido sigue a la vista.'));
}
