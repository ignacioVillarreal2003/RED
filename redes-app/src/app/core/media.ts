import { Injectable, signal, Signal } from '@angular/core';

/** Consultas de medios como señales. */
@Injectable({ providedIn: 'root' })
export class Media {
  readonly narrow = this.watch('(max-width: 680px)');
  readonly reduced = this.watch('(prefers-reduced-motion: reduce)');
  private watch(query: string): Signal<boolean> {
    const mq = matchMedia(query);
    const s = signal(mq.matches);
    mq.addEventListener('change', e => s.set(e.matches));
    return s.asReadonly();
  }
}
