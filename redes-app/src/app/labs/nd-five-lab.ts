import { Component, computed, signal } from '@angular/core';

/** Los cinco mensajes: nombre, tipo de ICMPv6, quién lo envía, a quién y para qué. */
export const FIVE = [
  { n: 'Solicitud de router', s: 'RS', t: 133, f: 'Un equipo', to: 'ff02::2, todos los routers', x: '«¿Hay algún router aquí?»' },
  { n: 'Anuncio de router', s: 'RA', t: 134, f: 'Un router', to: 'ff02::1, todos los nodos', x: '«Soy un router. Esta red es así.»' },
  { n: 'Solicitud de vecino', s: 'NS', t: 135, f: 'Cualquiera', to: 'El grupo de nodo solicitado', x: '«¿Quién tiene esta dirección? Dime tu MAC.»' },
  { n: 'Anuncio de vecino', s: 'NA', t: 136, f: 'El dueño de la dirección', to: 'Quien preguntó', x: '«Es mía, y esta es mi MAC.»' },
  { n: 'Redirección', s: 'Redirect', t: 137, f: 'Un router', to: 'El equipo que le envió el paquete', x: '«Para ese destino hay un camino mejor en tu propia red.»' },
] as const;
export const Q: { q: string; a: number; x: string }[] = [
  { q: 'PC1 quiere imprimir. Sabe la dirección IPv6 de la impresora y no su MAC.', a: 2, x: 'Se busca a un vecino por su dirección. En IPv4 sería una pregunta ARP.' },
  { q: 'Una portátil se conecta al Wi-Fi y no quiere esperar para tener dirección.', a: 0, x: 'Pregunta por un router. La respuesta le traerá el prefijo.' },
  { q: 'La impresora le dice a PC1 cuál es su MAC.', a: 3, x: 'La respuesta va directamente a PC1, no a un grupo.' },
  { q: 'R1 recuerda a toda la oficina cuál es el prefijo, aunque nadie haya preguntado.', a: 1, x: 'Los anuncios de router también son periódicos.' },
  { q: 'Un equipo eligió una dirección y quiere saber si ya tiene dueño.', a: 2, x: 'Es el mismo mensaje con otro fin: pregunta por su propia dirección. Si nadie contesta, está libre.' },
  { q: 'PC1 le envía a R1 un paquete que R2, en la misma red, entregaría antes.', a: 4, x: 'R1 reenvía el paquete igual, y le avisa a PC1 para la próxima vez.' },
  { q: 'Hace un minuto que R1 no sabe nada de PC2. Antes de borrarla, comprueba si sigue ahí.', a: 2, x: 'Esta vez la pregunta va directamente a la MAC que tenía anotada, sin usar el grupo.' },
];
/** Elegir el mensaje que corresponde a cada situación. */
@Component({
  selector: 'lab-nd-five',
  template: `<div class="lab"><p class="q" aria-live="polite"><b class="num">{{ i() + 1 }} de {{ Q.length }}</b> {{ Q[i()].q }}</p>
    <div class="g" role="group" aria-label="Mensaje">@for (m of FIVE; track m.t; let k = $index) { <button type="button" [attr.aria-pressed]="p() === k" [class.ok]="done() && k === Q[i()].a" [class.no]="!done() && p() === k" (click)="p.set(k)"><b>{{ m.n }}</b><span class="num">{{ m.s }}, tipo {{ m.t }}</span></button> }</div>
    <p class="say" aria-live="polite">@if (done()) { <strong class="ok">Correcto.</strong> {{ Q[i()].x }} } @else if (p() >= 0) { <strong class="bad">Ese no.</strong> Lo envía {{ FIVE[p()].f.toLowerCase() }} y dice {{ FIVE[p()].x }} } @else { Elige uno de los cinco. }</p>
    <button class="btn" [class.pri]="done()" type="button" (click)="next()">{{ i() === Q.length - 1 ? 'Volver a empezar' : 'Siguiente situación' }}</button></div>`,
  styles: `.q{font-weight:600;line-height:1.45;min-height:4.5rem}.q b{display:block;color:var(--acc);font-size:.93rem}.g{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:.5rem;margin-top:.8rem}.g button{font:inherit;color:inherit;text-align:left;padding:.65rem .85rem;border:2px solid var(--line);border-radius:10px;background:var(--bg);cursor:pointer;display:grid;gap:.1rem}.g button:hover{border-color:var(--acc)}.g span{font-size:.9rem;font-weight:500;color:var(--ink-2)}.g button.ok{border-color:var(--ok);color:inherit}.g button.no{border-color:var(--bad);color:inherit}.say{min-height:6rem}.say .ok{color:var(--ok)}.say .bad{color:var(--bad)}`,
})
export class NdFiveLab {
  protected readonly FIVE = FIVE; protected readonly Q = Q;
  protected readonly i = signal(0); protected readonly p = signal(-1);
  protected readonly done = computed(() => this.p() === Q[this.i()].a);
  protected next() { this.i.update(i => (i + 1) % Q.length); this.p.set(-1); }
}
