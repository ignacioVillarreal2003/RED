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
  malla(): Fill {
    const n = int(4, 12), m = (n * (n - 1)) / 2;
    return { k: 'completar', q: `Una empresa tiene ${n} sitios. ¿Cuántos enlaces necesita una malla completa? ¿Y una estrella con uno de ellos como centro?`, hint: 'Cada sitio se une con todos los demás. Cada enlace tiene dos extremos: no lo cuentes dos veces.', fields: [{ l: 'Malla completa', a: [`${m}`, `${m} enlaces`] }, { l: 'Estrella', a: [`${n - 1}`, `${n - 1} enlaces`] }], why: `Malla: ${n} × ${n - 1} ÷ 2 = ${m}. Estrella: ${n} − 1 = ${n - 1}.` };
  },
  linea(): Fill {
    const [c, ad, m, de] = pick([['O', 110, int(2, 60), 'OSPF'], ['S', 1, 0, 'una ruta estática'], ['D', 90, int(30, 990) * 256, 'EIGRP']] as [string, number, number, string][]);
    const net = `10.${int(1, 250)}.${int(0, 250)}.0/24`, via = `172.16.${int(0, 250)}.${pick([1, 2])}`;
    return { k: 'completar', q: 'Lee esta línea de show ip route y completa los datos.', code: `${c}    ${net} [${ad}/${m}] via ${via}`, codeTitle: 'show ip route', hint: 'Entre corchetes va primero la confianza en el origen y después el costo del camino.', fields: [{ l: 'Distancia administrativa', a: [`${ad}`] }, { l: 'Métrica', a: [`${m}`] }, { l: 'Siguiente salto', a: [via] }], why: `La letra ${c} indica ${de}, con distancia ${ad}. La métrica es ${m}, y el paquete se le entrega a ${via}.` };
  },
  eui(): Fill {
    const h = (n: number) => n.toString(16).padStart(2, '0'), b = [int(0, 63) * 4, int(0, 255), int(0, 255), int(0, 255), int(0, 255), int(0, 255)], x = [h(b[0] ^ 2), h(b[1]), h(b[2]), 'ff', 'fe', h(b[3]), h(b[4]), h(b[5])], g = [0, 2, 4, 6].map(i => x[i] + x[i + 1]);
    return { k: 'completar', q: `Forma con EUI-64 el identificador de interfaz de la MAC ${b.map(h).join(':')}.`, hint: 'Inserta fffe en el medio e invierte el séptimo bit del primer byte: suma 2 a ese byte.', fields: [{ l: 'ID de interfaz', a: [g.join(':'), g.map(q => q.replace(/^0{1,3}/, '')).join(':')] }], why: `El primer byte pasa de ${h(b[0])} a ${x[0]}. Con fffe en el medio queda ${g.join(':')}.` };
  },
  nodo(): Fill {
    const h = [int(4096, 65535), int(4096, 65535), int(4096, 65535), int(4096, 65535)].map(n => n.toString(16)), t = 'ff' + h[2].slice(2) + ':' + h[3];
    return { k: 'completar', q: `¿Cuál es el grupo de nodo solicitado de 2001:db8:50:11:${h.join(':')}?`, hint: 'ff02::1:ff y los últimos seis dígitos.', fields: [{ l: 'Grupo', a: [`ff02::1:${t}`] }], why: `Los últimos 24 bits son ${h[2].slice(2)}${h[3]}. Se agregan a ff02::1:ff y queda ff02::1:${t}.` };
  },
  quien(): Choice {
    const s = int(1, 99), near = Math.random() < .5, o = near ? s : s + int(1, 40), d = int(16, 99), dst = Math.random() < .25 ? `fe80::${d}` : `2001:db8:50:${o}::${d}`, loc = near || dst.startsWith('fe80');
    return { k: 'opcion', q: `Un equipo es 2001:db8:50:${s}::${int(100, 199)}/64 y su puerta de enlace es fe80::1. Envía un paquete a ${dst}. ¿De quién necesita la MAC?`, ok: loc ? `De ${dst}` : 'De fe80::1', no: [loc ? ['De fe80::1', 'El destino está en el mismo enlace. No hace falta el router.'] : [`De ${dst}`, 'Está en otra red. Su MAC no sirve en este cable.'], ['De ff02::1', 'Es un grupo. Su MAC se calcula, no se averigua.']], why: loc ? (dst.startsWith('fe80') ? 'Una dirección fe80 está siempre en el mismo enlace.' : 'Los primeros 64 bits coinciden: es un vecino.') : `La subred ${o} no es la ${s}. El paquete va al router.` };
  },
  poe(): Fill {
    const w = pick([370, 740]), a = int(4, 14), b = int(2, 7), u = a * 13 + b * 25, l = w - u;
    return { k: 'completar', q: `Un switch entrega ${w} W por PoE. Tiene ${a} cámaras de 13 W y ${b} puntos de acceso de 25 W.`, fields: [{ l: 'Vatios usados', a: [String(u)] }, { l: 'Vatios libres', a: [String(l)] }], why: `${a} × 13 + ${b} × 25 = ${u}. Quedan ${w} − ${u} = ${l} W.` };
  },
  espera(): Fill {
    const n = pick([125, 250, 500, 1000, 1500]), v = pick([10, 100, 1000]), t = (n * 8) / v;
    return { k: 'completar', q: `Un switch almacena y reenvía. ¿Cuántos microsegundos tarda en recibir ${n} bytes a ${v} Mbps?`, fields: [{ l: 'Microsegundos', a: [String(t), String(t).replace('.', ',')] }], why: `${n} × 8 = ${n * 8} bits. A ${v} Mbps pasan ${v} bits por microsegundo: ${n * 8} ÷ ${v} = ${t}.` };
  },
  encerrar(): Choice {
    const P = ['El cable de PC1', 'El enlace entre S1 y S2', 'El router R1', 'La salida a Internet'], T: [string, number[]][] = [['PC1 a PC2, los dos en S1', [0]], ['PC1 a PC3, que está en S2', [0, 1]], ['PC3 a R1, los dos en S2', [2]], ['PC3 a Internet', [2, 3]]], f = int(0, 3);
    const no = ['PC1 no llegaría ni a PC2, y PC3 navegaría.', 'PC1 llegaría a PC2 y no a PC3. PC3 navegaría.', 'Los equipos se verían entre ellos, y nadie llegaría a R1.', 'Todos llegarían a R1, y nadie más lejos.'];
    return { k: 'opcion', q: 'Hay una sola falla. ¿Dónde está?', code: T.map(([n, p]) => `${n.padEnd(28)}${p.includes(f) ? 'falla' : 'responde'}`).join('\n'), codeTitle: 'Pruebas', ok: P[f], no: P.map((x, i) => [x, no[i]] as [string, string]).filter((_, i) => i !== f), why: 'Lo que responde descarta todo lo que atravesó. La falla está en lo que comparten las pruebas que fallan y no usan las demás.' };
  },
  mitades(): Fill {
    const e = int(3, 10), n = 2 ** e;
    return { k: 'completar', q: `Hay ${n} tramos y una sola falla. ¿Cuántas pruebas necesitas si siempre partes por la mitad?`, fields: [{ l: 'Pruebas', a: [String(e)] }], why: `Cada prueba deja la mitad. Hay que dividir ${n} por 2, ${e} veces, para llegar a 1.` };
  },
} satisfies Record<string, () => Item>;
export type Drill = keyof typeof GEN;
export const DRILL_NAMES: Record<Drill, string> = { encerrar: 'Encerrar la falla', mitades: 'Buscar por mitades', poe: 'Vatios de PoE', espera: 'Espera en un switch', quien: 'Por quién preguntar', eui: 'EUI-64', nodo: 'Nodo solicitado', linea: 'Leer una ruta', malla: 'Enlaces de una malla', bin: 'Binario y decimal', tiempo: 'Tiempo de descarga', mascara: 'Prefijos y máscaras', red: 'Datos de una subred', misma: '¿Vecino o router?', hex: 'Hexadecimal', v6: 'Acortar IPv6', ruta: 'Elegir la ruta', puerto: 'Puertos' };
export const drill = (k: Drill): Item => GEN[k]();

/** Generadores que corresponden a cada módulo. */
export const DRILLS: Record<number, Drill[]> = { 1: ['bin', 'tiempo'], 7: ['hex'], 8: ['bin', 'mascara', 'red'], 9: ['red', 'mascara', 'misma'], 10: ['hex', 'v6'], 12: ['misma'], 13: ['misma'], 14: ['ruta', 'misma'], 15: ['puerto'], 16: ['puerto'], 17: ['misma', 'red', 'ruta'], 201: ['tiempo'], 202: ['malla'], 203: ['ruta', 'linea', 'misma'], 204: ['v6', 'eui', 'nodo'], 205: ['quien', 'nodo', 'eui'], 206: ['espera', 'poe'], 207: ['encerrar', 'mitades'] };
