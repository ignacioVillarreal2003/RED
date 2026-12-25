import type { Choice, Fill, Item } from './exercise';
import { zip6 } from './ipv6';

/** Generadores: cada llamada devuelve un ejercicio nuevo, con su explicación. */
const int = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
const pick = <T>(a: readonly T[]) => a[int(0, a.length - 1)];
const bin8 = (n: number) => n.toString(2).padStart(8, '0');
const toN = (o: number[]) => o.reduce((s, x) => s * 256 + x, 0);
const toIp = (n: number) => [24, 16, 8, 0].map(s => Math.floor(n / 2 ** s) % 256).join('.');
const maskOf = (p: number) => toIp(2 ** 32 - 2 ** (32 - p));
const netOf = (n: number, p: number) => n - (n % 2 ** (32 - p));
const privateIp = () => toN(pick([[192, 168, int(0, 254), int(1, 254)], [172, int(16, 31), int(0, 254), int(1, 254)], [10, int(0, 254), int(0, 254), int(1, 254)]]));
/** Dirección privada que puede usar un equipo: ni la de red ni la de difusión. */
const hostIp = (p: number) => netOf(privateIp(), p) + int(1, 2 ** (32 - p) - 2);
/** Octeto en el que cae el corte, y tamaño del salto en ese octeto. */
const jump = (p: number) => ({ oct: Math.ceil(p / 8), size: 2 ** ((8 - (p % 8)) % 8) });
const ORD = ['', 'primer', 'segundo', 'tercer', 'cuarto'];

const PORTS: [string, string][] = [['HTTP', '80'], ['HTTPS', '443'], ['SSH', '22'], ['Telnet', '23'], ['DNS', '53'], ['SMTP entre servidores', '25'], ['POP3', '110'], ['IMAP', '143'], ['FTP, para las órdenes', '21'], ['DHCP, del lado del servidor', '67'], ['DHCP, del lado del cliente', '68']];

const GEN = {
  bin(): Fill {
    const n = int(1, 255), b = bin8(n), used = [...b].map((x, i) => (x === '1' ? 2 ** (7 - i) : 0)).filter(Boolean);
    return Math.random() < .5
      ? { k: 'completar', q: `Convierte ${n} a binario, con ocho bits.`, hint: 'Resta, en orden, los pesos que quepan: 128, 64, 32, 16, 8, 4, 2 y 1.', fields: [{ l: 'Binario', a: [b] }], why: `${n} = ${used.join(' + ')}. Se escribe un 1 en cada uno de esos pesos y un 0 en los demás: ${b}.` }
      : { k: 'completar', q: `Convierte ${b} a decimal.`, hint: 'Suma los pesos de las posiciones que tienen un 1.', fields: [{ l: 'Decimal', a: [`${n}`] }], why: `${used.join(' + ')} = ${n}.` };
  },
  tiempo(): Fill {
    const mb = pick([100, 250, 500, 750, 1000, 1500, 3000]), v = pick([10, 20, 25, 50, 100, 200]), s = (mb * 8) / v;
    return { k: 'completar', q: `¿Cuántos segundos tarda, como mínimo, en bajar un archivo de ${mb} MB por una conexión de ${v} Mbps?`, hint: 'El archivo está en bytes y la conexión, en bits.', fields: [{ l: 'Segundos', a: [`${s}`, `${s} s`, `${s} segundos`] }], why: `${mb} MB × 8 = ${mb * 8} Mb. ${mb * 8} ÷ ${v} = ${s} segundos. Es el mínimo teórico: en la práctica se suman encabezados, esperas y otros usos.` };
  },
  mascara(): Fill {
    const p = int(20, 30), h = 2 ** (32 - p) - 2;
    return { k: 'completar', q: `Una red usa el prefijo /${p}.`, hint: `Son ${p} unos y ${32 - p} ceros.`, fields: [{ l: 'Máscara en decimal', a: [maskOf(p)] }, { l: 'Equipos que caben', a: [`${h}`] }], why: `Con ${p} bits de red, la máscara es ${maskOf(p)}. Quedan ${32 - p} bits de host: 2^${32 - p} − 2 = ${h}. Se restan la dirección de red y la de difusión.` };
  },
  red(): Fill {
    const p = pick([24, 25, 26, 27, 28, 29, 30, 22, 23, 20]), ip = hostIp(p), n = netOf(ip, p), b = n + 2 ** (32 - p) - 1, j = jump(p);
    return { k: 'completar', q: `Un equipo tiene la dirección ${toIp(ip)}/${p}.`, hint: `La máscara es ${maskOf(p)}. En el ${ORD[j.oct]} octeto, las redes van de ${j.size} en ${j.size}.`, fields: [{ l: 'Dirección de red', a: [toIp(n)] }, { l: 'Primer equipo', a: [toIp(n + 1)] }, { l: 'Último equipo', a: [toIp(b - 1)] }, { l: 'Dirección de difusión', a: [toIp(b)] }], why: `Con /${p}, las redes avanzan de ${j.size} en ${j.size} en el ${ORD[j.oct]} octeto. El múltiplo que no se pasa da la red ${toIp(n)}. La siguiente empieza en ${toIp(b + 1)}, así que la difusión es la anterior: ${toIp(b)}.` };
  },
  misma(): Choice {
    const p = pick([24, 25, 26, 27, 28, 23, 22]), a = hostIp(p), size = 2 ** (32 - p), na = netOf(a, p);
    const near = Math.random() < .5;
    let b = near ? na + int(1, size - 2) : na + size * pick([-1, 1]) + int(1, size - 2);
    if (b === a) b = a === na + 1 ? a + 1 : a - 1;
    const same = netOf(b, p) === na, yes = 'Directo: están en la misma red', no = 'A la puerta de enlace: están en redes distintas';
    return { k: 'opcion', q: `El equipo ${toIp(a)}/${p} quiere enviar un paquete a ${toIp(b)}. ¿A quién se lo entrega?`, hint: 'Calcula la dirección de red de los dos con la máscara de quien envía.', ok: same ? yes : no, no: [[same ? no : yes]], why: `Con /${p}, el origen está en ${toIp(na)} y el destino, en ${toIp(netOf(b, p))}. ${same ? 'Coinciden, así que es un vecino.' : 'No coinciden, así que el paquete va al router.'}` };
  },
  hex(): Fill {
    const n = int(16, 255), h = n.toString(16).toUpperCase(), [x, y] = [Math.floor(n / 16), n % 16];
    return Math.random() < .5
      ? { k: 'completar', q: `Convierte el hexadecimal ${h} a decimal.`, hint: 'El primer dígito vale 16 veces más que el segundo.', fields: [{ l: 'Decimal', a: [`${n}`] }], why: `${h[0]} vale ${x} y ${h[1]} vale ${y}. ${x} × 16 + ${y} = ${n}.` }
      : { k: 'completar', q: `Convierte ${bin8(n)} a hexadecimal.`, hint: 'Separa los ocho bits en dos grupos de cuatro.', fields: [{ l: 'Hexadecimal', a: [h, `0x${h}`] }], why: `${bin8(n).slice(0, 4)} es ${h[0]} y ${bin8(n).slice(4)} es ${h[1]}. Juntos forman ${h}.` };
  },
  v6(): Fill {
    const h = ['2001', '0db8', ...Array.from({ length: 6 }, () => int(1, 0xffff).toString(16).padStart(4, '0'))];
    const from = int(2, 5), len = int(2, 7 - from);
    for (let i = from; i < from + len; i++) h[i] = '0000';
    const k = pick([2, 3, 4, 5, 6, 7].filter(i => i < from || i >= from + len));
    h[k] = int(1, 255).toString(16).padStart(4, '0');
    return { k: 'completar', q: `Escribe la forma más corta de ${h.join(':')}`, hint: 'Primero quita los ceros a la izquierda de cada hexteto. Después reemplaza la cadena de ceros más larga por ::.', fields: [{ l: 'Forma corta', a: [zip6(h)] }], why: `Hay ${len} hextetos en cero seguidos, que se reemplazan por ::. En los demás se quitan los ceros de la izquierda: ${zip6(h)}.` };
  },
  ruta(): Choice {
    const x = int(1, 200), y = int(1, 200), R = [['10.0.0.0/8', 'G0/0'], [`10.${x}.0.0/16`, 'G0/1'], [`10.${x}.${y}.0/24`, 'G0/2'], ['0.0.0.0/0', 'G0/3']];
    const w = int(0, 3), dst = [`10.${x === 200 ? 1 : x + 1}.${y}.${int(1, 254)}`, `10.${x}.${y === 200 ? 1 : y + 1}.${int(1, 254)}`, `10.${x}.${y}.${int(1, 254)}`, `172.20.${y}.${int(1, 254)}`][w];
    return { k: 'opcion', q: `Llega un paquete para ${dst}. ¿Por qué interfaz sale?`, code: R.map(r => `${r[0].padEnd(20)}${r[1]}`).join('\n'), codeTitle: 'Tabla de enrutamiento', hint: 'Busca todas las rutas que coinciden y quédate con la del prefijo más largo.', ok: `${R[w][1]}, por la ruta ${R[w][0]}`, no: R.filter((_, i) => i !== w).map(r => [`${r[1]}, por la ruta ${r[0]}`] as [string]), why: `${w === 3 ? 'Ninguna red específica coincide, así que se usa la ruta predeterminada' : `La coincidencia más específica es ${R[w][0]}`}. Sale por ${R[w][1]}.` };
  },
  puerto(): Fill | Choice {
    const [s, p] = pick(PORTS);
    if (Math.random() < .5) return { k: 'completar', q: `¿Qué puerto usa normalmente ${s}?`, fields: [{ l: 'Puerto', a: [p] }], why: `${s} usa el puerto ${p}. Es una convención: el administrador puede elegir otro.` };
    const others = PORTS.filter(x => x[1] !== p);
    const no = [0, 1, 2].map(() => others.splice(int(0, others.length - 1), 1)[0][0]);
    return { k: 'opcion', q: `Una captura muestra tráfico hacia el puerto ${p}. ¿Qué servicio es lo más probable?`, ok: s, no: no.map(n => [n] as [string]), why: `El puerto ${p} es el habitual de ${s}. No es una garantía: el número indica una costumbre, no el contenido.` };
  },
} satisfies Record<string, () => Item>;
export type Drill = keyof typeof GEN;
export const DRILL_NAMES: Record<Drill, string> = { bin: 'Binario y decimal', tiempo: 'Tiempo de descarga', mascara: 'Prefijos y máscaras', red: 'Datos de una subred', misma: '¿Vecino o router?', hex: 'Hexadecimal', v6: 'Acortar IPv6', ruta: 'Elegir la ruta', puerto: 'Puertos' };
export const drill = (k: Drill): Item => GEN[k]();

/** Generadores que corresponden a cada módulo. */
export const DRILLS: Record<number, Drill[]> = { 1: ['bin', 'tiempo'], 7: ['hex'], 8: ['bin', 'mascara', 'red'], 9: ['red', 'mascara', 'misma'], 10: ['hex', 'v6'], 12: ['misma'], 13: ['misma'], 14: ['ruta', 'misma'], 15: ['puerto'], 16: ['puerto'], 17: ['misma', 'red', 'ruta'] };
