import { Component, computed, signal } from '@angular/core';

const REAL = { ssid: 'CasaAzul', sec: 'WPA2', key: 'Lluvia-en-Abril' };
/** Conexión manual a una red oculta: cada dato debe coincidir exactamente. */
@Component({
  selector: 'lab-join',
  template: `<div class="lab two"><form (submit)="$event.preventDefault(); tried.set(true)" autocomplete="off"><h4>Tu teléfono</h4>
      <label class="field"><span>Nombre de la red (SSID)</span><input type="text" spellcheck="false" [value]="ssid()" (input)="ssid.set($any($event.target).value); tried.set(false)"></label>
      <label class="field"><span>Seguridad</span><select (change)="sec.set($any($event.target).value); tried.set(false)">@for (s of ['Ninguna', 'WPA2', 'WPA3']; track s) { <option [selected]="s === sec()">{{ s }}</option> }</select></label>
      <label class="field"><span>Frase de contraseña</span><input type="text" spellcheck="false" [value]="key()" (input)="key.set($any($event.target).value); tried.set(false)"></label>
      <div class="row"><button class="btn pri" type="submit">Conectar</button></div></form>
    <div><h4>Configuración del router</h4><dl><dt>SSID</dt><dd class="num">{{ R.ssid }}</dd><dt>Difusión del SSID</dt><dd>Desactivada</dd><dt>Seguridad</dt><dd>{{ R.sec }}</dd><dt>Frase de contraseña</dt><dd class="num">{{ R.key }}</dd></dl>
      <p class="say" aria-live="polite" [class.ok]="tried() && !err()">{{ !tried() ? 'El formulario tiene errores a propósito. Corrígelos hasta lograr la conexión.' : err() || 'Conectado. Los tres datos coinciden.' }}</p></div></div>`,
  styles: `form{display:grid;gap:.9rem}h4{margin:0 0 .3rem;font-size:1.05rem}dl{margin:0}dt{color:var(--ink-2);font-size:.95rem}dd{margin:0 0 .5rem;font-weight:600}`,
})
export class JoinLab {
  protected readonly R = REAL;
  protected readonly ssid = signal('casaazul');
  protected readonly sec = signal('Ninguna');
  protected readonly key = signal('Lluvia-en-abril ');
  protected readonly tried = signal(false);
  protected readonly err = computed(() => {
    if (this.ssid() !== REAL.ssid) return this.ssid().trim().toLowerCase() === REAL.ssid.toLowerCase() ? 'No se encuentra la red. El SSID distingue mayúsculas de minúsculas y también cuentan los espacios.' : 'No se encuentra ninguna red con ese nombre.';
    if (this.sec() !== REAL.sec) return 'El tipo de seguridad no coincide con el que usa el router.';
    if (this.key() !== REAL.key) return this.key().trim() === REAL.key ? 'Contraseña incorrecta. Hay un espacio de más.' : 'Contraseña incorrecta. Compárala letra por letra: las mayúsculas cuentan.';
    return '';
  });
}
