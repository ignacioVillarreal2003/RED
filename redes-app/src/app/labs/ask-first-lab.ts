import { Component, computed, signal } from '@angular/core';

export const ASK: { q: string; a: string; v: 0 | 1 | 2; w: string }[] = [
  { q: '¿A quién más le pasa?', a: '«A los cuatro de esta sala. En la sala de al lado, no».', v: 2, w: 'Descarta el servidor, el router y el proveedor. Apunta a algo que comparten esos cuatro.' },
  { q: '¿Desde cuándo?', a: '«Desde las diez y cuarto, más o menos».', v: 2, w: 'Con una hora se puede buscar en los registros.' },
  { q: '¿Qué cambió antes de eso?', a: '«Vinieron a mover los escritorios».', v: 2, w: 'Es la mejor pista: alguien tocó cables.' },
  { q: '¿Qué mensaje aparece, exactamente?', a: '«Dice que no hay conexión de red».', v: 1, w: 'No es un sitio caído: el equipo no tiene enlace.' },
  { q: '¿Qué intentaste ya?', a: '«Reinicié la computadora dos veces».', v: 1, w: 'Evita repetirlo, y descarta un problema pasajero.' },
  { q: '¿Tocaste algo?', a: '«No, yo no toqué nada».', v: 0, w: 'Suena a acusación. Quien se siente culpable se calla justo lo que hace falta saber.' },
  { q: '¿Se cayó el servidor?', a: '«Eh… no sé. ¿Cómo lo veo?»', v: 0, w: 'Esa respuesta la tienes que averiguar tú.' },
  { q: '¿Es urgente?', a: '«¡Sí, muy urgente!»', v: 0, w: 'Casi siempre dirán que sí. Pregunta a cuántos afecta y qué no pueden hacer.' },
];
const MAX = 3;
/** Tres preguntas para entender una falla. */
@Component({
  selector: 'lab-ask-first',
  template: `<div class="lab"><p class="c">«Hola, no anda Internet». <span class="num">Preguntas: {{ p().length }} de ${MAX}</span></p>
    <ul>@for (x of ASK; track x.q; let i = $index) { <li [class.on]="p().includes(i)"><button type="button" [disabled]="p().includes(i) || full()" (click)="p.set([...p(), i])">{{ x.q }}</button>@if (p().includes(i)) { <p>{{ x.a }}</p><p class="w"><b [class]="['bad', 'mid', 'ok'][x.v]">{{ ['No ayuda.', 'Ayuda.', 'Vale mucho.'][x.v] }}</b>&ngsp;{{ x.w }}</p> }</li> }</ul>
    <p class="say" aria-live="polite">{{ msg() }}</p><button class="btn" [class.pri]="full()" type="button" (click)="p.set([])">Empezar de nuevo</button></div>`,
  styles: `.c{display:flex;flex-wrap:wrap;justify-content:space-between;gap:.5rem;font-weight:600}.c .num{font-size:.93rem;color:var(--ink-2)}ul{list-style:none;padding:0!important;margin:1rem 0!important;display:grid;gap:.45rem}li{margin:0!important;padding:0!important;border:2px solid var(--line);border-radius:10px;background:var(--bg);overflow:hidden}li.on{border-color:var(--acc)}button:not(.btn){width:100%;min-height:44px;text-align:left;padding:.65rem .95rem;font:600 1rem var(--sans);color:inherit;background:none;border:0;cursor:pointer}button:not(.btn):disabled{cursor:default}li:not(.on) button:disabled{color:var(--ink-2)}li p{padding:0 .95rem .6rem;margin:0!important}.w{color:var(--ink-2)}.ok{color:var(--ok)}.mid{color:var(--p2)}.bad{color:var(--bad)}.say{min-height:4.6rem}`,
})
export class AskFirstLab {
  protected readonly ASK = ASK; protected readonly p = signal<number[]>([]);
  protected readonly full = computed(() => this.p().length >= MAX);
  protected readonly msg = computed(() => {
    if (!this.full()) return 'Elige tres preguntas. Después habrá que decidir a dónde ir primero.';
    const s = this.p().reduce((a, i) => a + ASK[i].v, 0);
    return s === 6 ? 'Ya sabes a dónde ir: al switch que atiende esa sala, y a los cables que se movieron a las diez y cuarto. Sin haber escrito un comando.' : s >= 4 ? 'Vas bien encaminado, pero falta un dato clave: a quién le pasa, desde cuándo o qué cambió.' : 'Todavía no sabes por dónde empezar. Prueba con las tres preguntas que más descartan.';
  });
}
