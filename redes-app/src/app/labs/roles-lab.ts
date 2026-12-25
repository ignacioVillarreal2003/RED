import { Component, computed, signal } from '@angular/core';

/** El rol lo define el software: sin la pareja correcta no hay servicio. */
@Component({
  selector: 'lab-roles',
  template: `<div class="lab"><div class="tw"><table class="t"><thead><tr><th>Servicio</th><th>Software en el servidor</th><th>Software en el cliente</th><th>Resultado</th></tr></thead><tbody>
    @for (s of svc; track s.n; let i = $index) { <tr><th>{{ s.n }}</th>
      <td><label class="check"><input type="checkbox" [checked]="srv()[i]" (change)="flip(srv, i)">{{ s.s }}</label></td><td><label class="check"><input type="checkbox" [checked]="cli()[i]" (change)="flip(cli, i)">{{ s.c }}</label></td>
      <td [class.ok]="srv()[i] && cli()[i]">{{ srv()[i] ? (cli()[i] ? 'Funciona' : 'Nadie lo solicita') : cli()[i] ? 'Sin respuesta' : 'No disponible' }}</td></tr> }
    </tbody></table></div><p class="say" aria-live="polite">{{ msg() }}</p></div>`,
  styles: `.tw{margin:0}td:last-child{font-weight:600}td,th{text-align:left;padding:.5rem 1rem .5rem 0;border-bottom:1px solid var(--line);min-width:8rem}`,
})
export class RolesLab {
  protected readonly svc = [{ n: 'Web', s: 'Servidor web', c: 'Navegador' }, { n: 'Correo', s: 'Servidor de correo', c: 'Cliente de correo' }, { n: 'Archivos', s: 'Servidor de archivos', c: 'Explorador de archivos' }];
  protected readonly srv = signal([true, true, false]);
  protected readonly cli = signal([true, false, true]);
  protected flip(s: typeof this.srv, i: number) { s.update(a => a.map((v, k) => (k === i ? !v : v))); }
  protected readonly msg = computed(() => {
    const ok = this.srv().filter((v, i) => v && this.cli()[i]).length, wait = this.svc.filter((_, i) => !this.srv()[i] && this.cli()[i]);
    if (wait.length) return `${wait[0].n}: el cliente envía la solicitud, pero en el otro equipo no hay ningún programa que la atienda. La red puede estar perfecta y el servicio, aun así, no existir.`;
    return ok === 3 ? 'Los tres servicios funcionan en una sola máquina. Son tres programas distintos que comparten el mismo equipo.' : ok ? 'Solo funcionan los servicios que tienen las dos mitades: alguien que pide y alguien que responde.' : 'No hay ninguna pareja completa, así que no hay servicio.';
  });
}
