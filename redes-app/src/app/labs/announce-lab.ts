import { Component, computed, signal } from '@angular/core';

const D = [{ ip: '2001:db8:50:11::77', n: 'Un equipo del mismo cable' }, { ip: '2001:db8:60::10', n: 'Un servidor de otra red' }];
/** Lo que un host IPv6 aprende del anuncio de router, y qué hace si falta una parte. */
@Component({
  selector: 'lab-announce',
  template: `<div class="lab"><p class="h">El anuncio de R1 dice:</p>
    <label class="check"><input type="checkbox" [checked]="rt()" (change)="rt.set(!rt())"><span>«Puedes usarme como salida.» <small>Vigencia del router mayor que cero</small></span></label>
    <label class="check"><input type="checkbox" [checked]="px()" (change)="px.set(!px())"><span>«Aquí se usa el prefijo <span class="num">2001:db8:50:11::/64</span>.»</span></label>
    <label class="check" [class.dim]="!px()"><input type="checkbox" [checked]="on() && px()" [disabled]="!px()" (change)="on.set(!on())"><span>«Quien tenga ese prefijo está en este mismo cable.» <small>Indicador de prefijo en vínculo</small></span></label>
    <h4>Lo que PC1 anota en su tabla</h4>
    <ul class="t num">@for (r of table(); track r) { <li>{{ r }}</li> } @empty { <li>Nada, salvo su propia dirección</li> }</ul>
    <h4>Lo que hace con cada paquete</h4>
    <ul>@for (o of out(); track o.n) { <li><b>{{ o.n }}</b><span class="num ip">{{ o.ip }}</span><span [class]="o.s">{{ o.r }}</span></li> }</ul>
    <p class="say" aria-live="polite">{{ msg() }}</p></div>`,
  styles: `.h{font-weight:600}.check{align-items:flex-start;padding:.35rem 0}.check input{margin-top:.35rem}.check small{display:block;color:var(--ink-2)}.dim{opacity:.5}h4{margin:1.1rem 0 .4rem!important;font-size:1rem}ul{list-style:none;padding:0!important;margin:0!important;display:grid;gap:.4rem}li{margin:0!important;padding:.55rem .8rem!important;border:1px solid var(--line);border-radius:10px;background:var(--bg);display:grid;gap:.1rem;overflow-wrap:anywhere}.t li{font-size:.93rem}.ip{color:var(--ink-2);font-size:.93rem}`,
})
export class AnnounceLab {
  protected readonly rt = signal(true); protected readonly px = signal(true); protected readonly on = signal(true);
  private readonly link = computed(() => this.px() && this.on());
  protected readonly table = computed(() => [...(this.link() ? ['2001:db8:50:11::/64   en vínculo'] : []), ...(this.rt() ? ['::/0   por fe80::1 (R1)'] : [])]);
  protected readonly out = computed(() => D.map((d, i) => {
    const direct = i === 0 && this.link();
    return { ...d, s: direct ? 'ok' : this.rt() ? (i ? 'ok' : '') : 'bad', r: direct ? 'Lo entrega directamente' : this.rt() ? (i ? 'Se lo entrega a R1' : 'Se lo entrega a R1, aunque el destino esté al lado') : 'No tiene cómo enviarlo' };
  }));
  protected readonly msg = computed(() => {
    if (this.link() && this.rt()) return 'Con un solo mensaje, PC1 sabe quiénes son sus vecinos y por dónde se sale. Nadie escribió nada en el equipo.';
    if (this.link()) return 'Hay red local y no hay salida. Es lo mismo que ocurre en IPv4 cuando falta la puerta de enlace.';
    if (this.rt()) return 'Funciona, con un rodeo: PC1 no supone que un prefijo parecido signifique cercanía, así que todo va a R1. R1 devuelve el paquete al mismo cable, y puede avisarle a PC1 que hay un camino más corto.';
    return 'PC1 tiene una dirección, y aun así no puede hablar con nadie. En IPv6, tener dirección y saber quién está cerca son dos datos distintos.';
  });
}
