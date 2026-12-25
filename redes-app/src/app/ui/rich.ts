import { Component, computed, input } from '@angular/core';

/** Texto en el que lo escrito entre acentos graves se muestra como código. */
@Component({
  selector: 'app-rich',
  template: `@for (p of parts(); track $index) {@if ($odd) {<code>{{ p }}</code>} @else {{{ p }}}}`,
  styles: `code{overflow-wrap:anywhere}`,
})
export class Rich {
  readonly t = input.required<string>();
  protected readonly parts = computed(() => this.t().split('`'));
}
