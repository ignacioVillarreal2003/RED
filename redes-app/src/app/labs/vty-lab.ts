import { Component, computed, signal } from '@angular/core';

/** Lo que captura un intruso en una sesión de Telnet y en una de SSH. */
@Component({
  selector: 'lab-vty',
  template: `<div class="lab"><div class="row" role="group" aria-label="Protocolo"><button class="btn" type="button" [attr.aria-pressed]="!s()" (click)="s.set(false)">Telnet, puerto 23</button><button class="btn" type="button" [attr.aria-pressed]="s()" (click)="s.set(true)">SSH, puerto 22</button></div>
    <label class="field"><span>Lo que escribe el técnico (no uses una contraseña real)</span><input class="num" type="text" autocomplete="off" spellcheck="false" maxlength="40" [value]="v()" (input)="v.set($any($event.target).value)"></label>
    <div class="b"><section><h4>Llega al servidor</h4><p class="num">{{ v() || '—' }}</p></section><section [class.bad]="!s()" [class.ok]="s()"><h4>Captura el intruso</h4><p class="num">{{ seen() || '—' }}</p></section></div>
    <p class="say" aria-live="polite"><strong [class]="s() ? 'ok' : 'bad'">{{ s() ? 'Lo captura, pero no lo entiende.' : 'Lo lee tal como lo escribiste.' }}</strong> {{ s() ? 'Sin la clave de la sesión, son datos sin sentido. Sí puede saber que hay una conexión y entre qué equipos.' : 'No tuvo que adivinar ni descifrar nada. Con ese usuario y esa contraseña puede entrar después, cuando quiera.' }}</p></div>`,
  styles: `.field{margin-top:1rem}input{width:100%}.b{display:grid;grid-template-columns:1fr 1fr;gap:.7rem;margin:1.1rem 0}section{background:var(--bg);border:2px solid var(--line);border-radius:12px;padding:.9rem;min-width:0}h4{margin:0 0 .4rem!important;font-size:1rem}section p{margin:0!important;overflow-wrap:anywhere;font-size:.95rem;min-height:3.2rem}section.bad{border-color:var(--bad)}section.ok{border-color:var(--ok)}.say .ok{color:var(--ok)}.say .bad{color:var(--bad)}@media(max-width:560px){.b{grid-template-columns:minmax(0,1fr)}}`,
})
export class VtyLab {
  protected readonly s = signal(false);
  protected readonly v = signal('usuario cisco, contraseña cisco123');
  /** Solo parece cifrado: bytes sin relación legible con el texto, de largo fijo por bloques. */
  protected readonly seen = computed(() => {
    const t = this.v(); if (!this.s() || !t) return t;
    let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
    return Array.from({ length: (Math.floor(t.length / 16) + 1) * 16 }, () => { h = Math.imul(h ^ (h >>> 15), 2246822519) + 0x9e3779b9 >>> 0; return (h >>> 24).toString(16).padStart(2, '0'); }).join(' ');
  });
}
