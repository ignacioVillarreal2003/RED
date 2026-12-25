import { Component, computed, signal } from '@angular/core';

const Q = [{ n: 'www.cisco.com', ip: '172.230.155.162' }, { n: 'www.csico.example', ip: '' }];
/** Salida de nslookup en Windows y en Linux. */
@Component({
  selector: 'lab-nslook',
  template: `<div class="lab"><div class="row" role="group" aria-label="Sistema"><button class="btn" type="button" [attr.aria-pressed]="!lin()" (click)="lin.set(false)">Windows</button><button class="btn" type="button" [attr.aria-pressed]="lin()" (click)="lin.set(true)">Linux</button></div>
    <p class="q">Consulta</p><div class="row" role="group" aria-label="Consulta">@for (x of L; track x; let i = $index) { <button class="btn" type="button" [attr.aria-pressed]="k() === i" (click)="k.set(i)">{{ x }}</button> }</div>
    <pre tabindex="0" aria-label="Salida del comando">{{ out() }}</pre>
    <p class="say" aria-live="polite"><strong [class.bad]="k()">{{ M[k()][0] }}</strong> {{ M[k()][1] }}</p></div>`,
  styles: `.q{margin:1rem 0 .5rem!important;font-weight:600}pre{background:var(--bg);border-radius:10px;padding:1rem;margin:1.1rem 0!important;font:500 .88rem/1.6 var(--mono);white-space:pre-wrap;overflow-wrap:anywhere;min-height:11.5rem}.say .bad{color:var(--bad)}`,
})
export class NslookLab {
  protected readonly L = ['Un nombre que existe', 'Un nombre mal escrito', 'El servidor DNS no responde'];
  protected readonly M = [['El nombre tiene dirección.', 'Las primeras líneas dicen qué servidor contestó. Las últimas, la respuesta.'], ['DNS funciona, el nombre no.', 'El servidor contestó que ese nombre no existe. Revisa si está bien escrito.'], ['No hubo respuesta.', 'Puede fallar el servidor DNS o la conexión hasta él. Prueba un ping a esa dirección y consulta a otro servidor.']];
  protected readonly lin = signal(false);
  protected readonly k = signal(0);
  protected readonly out = computed(() => {
    const k = this.k(), q = Q[k === 1 ? 1 : 0], s = '192.168.1.1';
    if (this.lin()) return `$ nslookup ${q.n}\n` + (k === 2 ? ';; connection timed out; no servers could be reached' : `Server:         ${s}\nAddress:        ${s}#53\n\n` + (k ? `** server can't find ${q.n}: NXDOMAIN` : `Non-authoritative answer:\nName:   ${q.n}\nAddress: ${q.ip}`));
    return `C:\\> nslookup ${q.n}\n` + (k === 2 ? `DNS request timed out.\n    timeout was 2 seconds.\nServer:  UnKnown\nAddress:  ${s}\n\n*** Request to UnKnown timed-out` : `Server:  router.casa\nAddress:  ${s}\n\n` + (k ? `*** router.casa can't find ${q.n}: Non-existent domain` : `Non-authoritative answer:\nName:    ${q.n}\nAddress:  ${q.ip}`));
  });
}
