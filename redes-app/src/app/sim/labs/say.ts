import { CABLES, SPEC, Dev } from '../engine/model';
import { lenMask } from '../engine/addr';
import type { Act } from './kit';

export interface Step { where: string; text?: string[]; code?: string }
const end = (s: string) => { const [n, p] = s.split(':'); return p ? `${n} (puerto ${p})` : n; };
const cable = (c?: string) => (c && c in CABLES ? CABLES[c as keyof typeof CABLES].label.toLowerCase() : '');
/** Traduce la configuración breve de equipos finales a las opciones que se ven en pantalla. */
function host(l: string): string {
  const [k, ...a] = l.trim().split(/\s+/), rest = l.trim().slice(k.length).trim();
  const net = (x: string) => { const [ip, n] = x.split('/'); return `${ip}, máscara ${lenMask(+n)}`; };
  switch (k) {
    case 'if': return `En la interfaz ${a[0]}:`;
    case 'ip': return a[0] === 'dhcp' ? 'Marca «Obtener dirección con DHCP».' : a[0] === 'none' ? 'Quita la dirección IP.' : `Dirección ${net(a[0])}.`;
    case 'gw': return a[0] === 'none' ? 'Deja vacía la puerta de enlace.' : `Puerta de enlace ${a[0]}.`;
    case 'dns': return a[0] === 'none' ? 'Deja vacío el servidor DNS.' : `Servidor DNS ${a[0]}.`;
    case 'ip6': return a[0] === 'auto' ? 'En IPv6, marca «Automática».' : `En IPv6, dirección ${a[0]}.`;
    case 'gw6': return `En IPv6, puerta de enlace ${a[0]}.`;
    case 'wifi': return `Wi-Fi: red ${a[0]}${a[1] ? `, clave ${a[1]}` : ', sin clave'}${a[2] ? `, canal ${a[2]}` : ''}.`;
    case 'speed': return `Placa de red: velocidad ${a[0]}.`;
    case 'duplex': return `Placa de red: dúplex ${a[0]}.`;
    case 'web': return a[0] === 'off' ? 'Desactiva el servicio web.' : `Activa el servicio web con la página «${rest}».`;
    case 'https': return a[0] === 'off' ? 'Desactiva el puerto 443.' : 'Activa también el puerto 443.';
    case 'ftp': return a[0] === 'off' ? 'Desactiva FTP.' : `Activa FTP con usuario ${a[0]} y clave ${a[1]}.`;
    case 'dnsd': return a[0] === 'off' ? 'Desactiva el servicio DNS.' : 'Activa el servicio DNS.';
    case 'rec': return `Registro DNS: ${a[0]}, tipo ${a[1]}, valor ${a[2]}.`;
    case 'norec': return `Quita el registro DNS ${a[0]}.`;
    case 'dhcpd': return a[0] === 'off' ? 'Desactiva el servicio DHCP.' : 'Activa el servicio DHCP.';
    case 'pool': return `DHCP: desde ${net(a[1])}, ${a[2]} direcciones${a[3] && a[3] !== '-' ? `, puerta de enlace ${a[3]}` : ''}${a[4] && a[4] !== '-' ? `, DNS ${a[4]}` : ''}.`;
    case 'lan': return `Dirección del router en la red local: ${a[0]}.`;
    case 'forward': return `Abre el puerto ${a[1]} hacia ${a[2]}, puerto ${a[3] ?? a[1]}.`;
    case 'noforward': return `Cierra el puerto ${a[0]}.`;
    default: return l;
  }
}
/** Pasos de la solución, en palabras o como órdenes. */
export function explain(sol: Act[], kindOf: (n: string) => Dev['kind'] | undefined): Step[] {
  const kinds = new Map<string, Dev['kind']>();
  return sol.map(a => {
    if ('wire' in a) { const [x, y, c, m] = a.wire.trim().split(/\s+/); return { where: 'Topología', text: [`Conecta ${end(x)} con ${end(y)}${cable(c) ? ` usando cable ${cable(c)}` : ''}${m ? `, de ${m} metros` : ''}.`] }; }
    if ('unwire' in a) return { where: 'Topología', text: [`Quita el cable de ${end(a.unwire)}.`] };
    if ('add' in a) { const [n, k] = a.add.split(/\s+/); kinds.set(n, k as Dev['kind']); return { where: 'Topología', text: [`Agrega un equipo de tipo ${SPEC[k as Dev['kind']].label} y llámalo ${n}.`] }; }
    if ('swap' in a) { const [p, c, m] = a.swap.split(/\s+/); return { where: 'Topología', text: [`Cambia el cable de ${end(p)} por ${cable(c)}${m ? `, de ${m} metros` : ''}.`] }; }
    const k = kinds.get(a.on) ?? kindOf(a.on), s: Step = { where: a.on };
    if (a.move) s.text = ['Muévelo más cerca del punto de acceso.'];
    if (a.power !== undefined) s.text = [a.power ? 'Enciéndelo.' : 'Apágalo.'];
    if (a.run) { if (k && !SPEC[k].ios) s.text = [...(s.text ?? []), ...a.run.split('\n').filter(x => x.trim()).map(host)]; else s.code = 'enable\nconfigure terminal\n' + a.run.split('\n').map(x => x.trim()).join('\n') + '\nend'; }
    if (a.cmd) s.code = (s.code ? s.code + '\n' : '') + a.cmd;
    return s;
  });
}
