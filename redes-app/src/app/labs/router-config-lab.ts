import { Component, computed, signal } from '@angular/core';

/** Panel de administración simulado con una revisión de seguridad en vivo. */
@Component({
  selector: 'lab-router-config',
  template: `<div class="lab two"><div class="c">
      <label class="field"><span>Contraseña de administración</span><input type="text" spellcheck="false" autocomplete="off" [value]="adm()" (input)="adm.set($any($event.target).value)"></label>
      <label class="field"><span>Nombre de la red (SSID)</span><input type="text" maxlength="32" spellcheck="false" [value]="ssid()" (input)="ssid.set($any($event.target).value)"></label>
      <label class="field"><span>Seguridad</span><select (change)="sec.set($any($event.target).value)">@for (s of ['Abierta', 'WEP', 'WPA2 Personal', 'WPA3 Personal']; track s) { <option [selected]="s === sec()">{{ s }}</option> }</select></label>
      <label class="field"><span>Frase de contraseña Wi-Fi</span><input type="text" spellcheck="false" autocomplete="off" [disabled]="sec() === 'Abierta'" [value]="key()" (input)="key.set($any($event.target).value)"></label>
      <label class="check"><input type="checkbox" [checked]="hide()" (change)="hide.set(!hide())">Ocultar el SSID</label><label class="check"><input type="checkbox" [checked]="guest()" (change)="guest.set(!guest())">Red de invitados separada</label></div>
    <div aria-live="polite"><p class="sc"><span class="num">{{ good() }}</span> de {{ checks().length }} puntos resueltos</p><ul>@for (k of checks(); track k.n) { <li><b [class]="k.ok ? 'ok' : 'bad'">{{ k.ok ? 'Bien' : 'Falta' }}</b><span>{{ k.t }}</span></li> }</ul>@if (hide()) { <p class="h">Ocultar el SSID no suma puntos: el nombre se puede descubrir igual, y a tus invitados les costará más conectarse.</p> }</div></div>
    <p class="w">Es una simulación. Usa datos inventados: nada de lo que escribas se guarda ni se envía.</p>`,
  styles: `.c{display:grid;gap:.8rem;align-content:start}.sc .num{font-size:2rem;color:var(--acc)}ul{list-style:none;margin:.6rem 0 0;padding:0}li{display:grid;grid-template-columns:3.4rem 1fr;gap:.6rem;padding:.6rem 0;border-top:1px solid var(--line);line-height:1.4}.h{color:var(--ink-2);margin-top:.8rem!important}.w{margin:0;padding:0 1.25rem 1.1rem;color:var(--ink-2);font-size:.95rem}`,
})
export class RouterConfigLab {
  protected readonly adm = signal('admin');
  protected readonly ssid = signal('MarcaX-AC1200');
  protected readonly sec = signal('Abierta');
  protected readonly key = signal('');
  protected readonly hide = signal(false);
  protected readonly guest = signal(false);
  protected readonly checks = computed(() => {
    const a = this.adm(), k = this.key(), open = this.sec() === 'Abierta', def = ['admin', 'password', '1234', ''].includes(a.toLowerCase());
    return [
      { n: 'a', ok: !def && a.length >= 10, t: def ? 'La contraseña de administración es la de fábrica: aparece en listas públicas.' : a.length < 10 ? 'La contraseña de administración ya no es la de fábrica, pero es corta. Usa al menos 10 caracteres.' : 'La contraseña de administración ya no es la de fábrica.' },
      { n: 's', ok: !!this.ssid().trim() && !/marca|ac\d{3,}|tp-?link|linksys|netgear|cisco|router/i.test(this.ssid()), t: 'El SSID no debe revelar la marca ni el modelo.' },
      { n: 'c', ok: /WPA/.test(this.sec()), t: open ? 'La red está abierta: cualquiera puede entrar y leer el tráfico sin cifrar.' : this.sec() === 'WEP' ? 'WEP se puede romper en minutos. Usa WPA2 o WPA3.' : `${this.sec()} cifra el tráfico de forma adecuada.` },
      { n: 'k', ok: !open && k.length >= 12 && k !== a, t: open ? 'Sin cifrado no hay frase de contraseña.' : k && k === a ? 'La frase Wi-Fi no debe ser igual a la contraseña de administración.' : 'La frase Wi-Fi debe ser larga: aquí se piden 12 caracteres o más.' },
      { n: 'g', ok: this.guest(), t: 'Con una red de invitados, las visitas usan Internet sin llegar a tus equipos.' },
    ];
  });
  protected readonly good = computed(() => this.checks().filter(c => c.ok).length);
}
