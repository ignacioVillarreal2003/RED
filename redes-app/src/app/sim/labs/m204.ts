import type { Lab, Practice } from './kit';

const P = '2001:db8:50:', up = (i: string, a: string, ll: string) => `int ${i}\nipv6 address ${a}/64\nipv6 address ${ll} link-local\nno shutdown`;
/** Ping por IPv6 entre dos equipos. */
const p6 = (c: Lab, a: string, b: string) => { const d = c.ip6(b); return d ? c.ping(a, d) : c.fail(`${b} no tiene una dirección IPv6 global.`); };
const has = (c: Lab, d: string, i: string, a: string) => { const f = c.iface(d, i); return (!!f?.on && !!f.ip6?.some(x => x.a === a && x.len === 64)) || c.fail(`${d}: ${i} debe estar activa y tener ${a}/64.`); };
const ll = (c: Lab, d: string, i: string, a: string) => c.iface(d, i)?.ll === a || c.fail(`${d}: la dirección de enlace local de ${i} no es ${a}.`);
const auto = (c: Lab, d: string, net: string) => !!c.ip6(d)?.startsWith(net) || c.fail(c.ip6(d) ? `${d} tiene ${c.ip6(d)}, que no es de la red esperada.` : `${d} solo tiene su dirección de enlace local.`);
export const LABS: Practice[] = [
  {
    id: '204-basico', mod: 204, level: 'básico', title: 'Las direcciones de una portátil', min: 20,
    goal: 'Reconocer las direcciones IPv6 de un equipo y configurar uno a mano y otro en automático.', skills: ['ipconfig', 'enlace local', 'SLAAC', 'IPv6 manual'],
    story: 'R1 ya anuncia IPv6 en la oficina, 2001:db8:50:11::/64. TI está en automático y sirve de modelo. A MUSA nadie le activó IPv6.\nEl servidor SRV es nuevo. Como todo servidor de la empresa, lleva una dirección escrita a mano: 2001:db8:50:100::5. R1 es fe80::1 en las dos redes.',
    topo: { dev: 'TI laptop 100 120;MUSA laptop 100 320;S2 switch 290 220;R1 router 480 220;SRV server 680 220', wire: 'TI S2:f0/1;MUSA S2:f0/2;R1:g0/0 S2:g0/1;R1:g0/1 SRV', cfg: {
      TI: 'ip6 auto', SRV: 'web Sede', R1: 'ipv6 unicast-routing\n' + up('g0/0', P + '11::1', 'fe80::1') + '\n' + up('g0/1', P + '100::1', 'fe80::1') } },
    tasks: [
      { text: 'Mira las direcciones de TI con ipconfig.', check: c => c.did('TI', /^ipconfig/), hints: ['Hay dos direcciones IPv6. Una empieza con 2001 y la otra, con fe80.', 'Compara los últimos cuatro grupos de las dos.'] },
      { text: 'Desde TI, haz ping a la puerta de enlace por su dirección de enlace local.', check: c => c.did('TI', /^ping .*fe80::1\b/), hints: ['ipconfig te muestra cuál es. Es la dirección fe80 de R1.', 'ping fe80::1'] },
      { text: 'Pon a MUSA en automático.', check: c => auto(c, 'MUSA', P + '11:'), hints: ['En sus propiedades, sección IPv6, marca «Automática».'] },
      { text: 'Configura SRV a mano, con la dirección de enlace local de R1 como puerta de enlace.', check: c => (c.ip6('SRV') === P + '100::5' || c.fail('SRV no tiene la dirección 2001:db8:50:100::5.')) && (c.dev('SRV').g.gw6 === 'fe80::1' || c.fail('La puerta de enlace de SRV no es fe80::1.')), hints: ['Dirección 2001:db8:50:100::5, prefijo 64, puerta de enlace fe80::1.'] },
      { text: 'Comprueba que TI y MUSA llegan a SRV.', check: c => p6(c, 'TI', 'SRV') && p6(c, 'MUSA', 'SRV') && c.did('MUSA', /^ping 2001:db8:50:100::5/), hints: ['Hazlo desde la terminal de MUSA: ping 2001:db8:50:100::5'] },
    ],
    result: 'Las dos portátiles tienen direcciones 2001:db8:50:11: distintas y llegan a SRV.',
    sol: [{ on: 'TI', cmd: 'ipconfig /all\nping fe80::1' }, { on: 'MUSA', run: 'ip6 auto' }, { on: 'SRV', run: 'ip6 2001:db8:50:100::5/64\ngw6 fe80::1' }, { on: 'MUSA', cmd: 'ping 2001:db8:50:100::5' }],
    why: 'La portátil armó sola las dos direcciones, con los mismos 64 bits finales. En este simulador salen de la MAC, con EUI-64: fíjate en el ff:fe del medio. Una portátil real usaría números al azar.\nLa puerta de enlace es fe80::1 en la oficina y también en la red de servidores. No es un conflicto: son dos enlaces, y en cada uno hay un solo fe80::1.',
    errors: [['Hacer ping a la dirección fe80 de SRV desde TI', 'SRV está en otro enlace. TI lo busca en su propio cable y no lo encuentra.'], ['Escribir 2001:db8:50:100::1 en SRV', 'Es la dirección de R1. Un equipo real la detectaría como duplicada y no la usaría.']],
    read: ['la-direccion-de-enlace-local', 'ipv6-en-un-equipo-con-windows', 'reconocer-una-direccion-ipv6'],
  },
  {
    id: '204-intermedio', mod: 204, level: 'intermedio', title: 'IPv6 en la sede, desde cero', min: 30,
    goal: 'Configurar IPv6 en un router: direcciones globales y de enlace local, anuncios y salida a Internet.', skills: ['ipv6 unicast-routing', 'link-local', 'show ipv6 route', 'ruta predeterminada'],
    story: 'R1 está encendido y sin configurar. La empresa recibió 2001:db8:50::/48, y Halimah hizo este plan:\nOficina, Gi0/0: subred 11. Servidores, Gi0/1: subred 100. Enlace con el proveedor, Se0/0/0: subred f1.\nR1 termina en ::1 en las tres redes y su dirección de enlace local es fe80::1 en las tres interfaces. El proveedor es fe80::2, ya está configurado y conoce la ruta de vuelta.',
    topo: { dev: 'PC1 pc 90 130;PC2 pc 90 330;S2 switch 260 230;R1 router 440 230;SRV server 440 400;ISP router 440 70;WEB server 660 70', wire: 'PC1 S2:f0/1;PC2 S2:f0/2;R1:g0/0 S2:g0/1;R1:g0/1 SRV;ISP:s0/0/0 R1:s0/0/0 serial;ISP:g0/0 WEB', cfg: {
      PC1: 'ip6 auto', PC2: 'ip6 auto', SRV: `ip6 ${P}100::5/64\ngw6 fe80::1\nweb Sede`, WEB: 'ip6 2001:db8:80::10/64\ngw6 fe80::1\nweb Internet',
      ISP: 'ipv6 unicast-routing\n' + up('s0/0/0', P + 'f1::2', 'fe80::2') + '\nclock rate 2000000\n' + up('g0/0', '2001:db8:80::1', 'fe80::1') + '\nexit\nipv6 route 2001:db8:50::/48 s0/0/0 fe80::1' } },
    tasks: [
      { text: 'Configura las direcciones globales de las tres interfaces de R1 y actívalas.', check: c => has(c, 'R1', 'g0/0', P + '11::1') && has(c, 'R1', 'g0/1', P + '100::1') && has(c, 'R1', 's0/0/0', P + 'f1::1'), hints: ['ipv6 address 2001:db8:50:11::1/64, sin espacio antes de la barra.', 'Falta no shutdown en alguna.', 'La subred es el cuarto grupo: 11, 100 y f1.'] },
      { text: 'Fija fe80::1 como dirección de enlace local en las tres.', check: c => ['g0/0', 'g0/1', 's0/0/0'].every(i => ll(c, 'R1', i, 'fe80::1')), hints: ['Se puede repetir, porque cada interfaz es otro enlace.', 'ipv6 address fe80::1 link-local'] },
      { text: 'Consigue que PC1 y PC2 formen su dirección.', check: c => (!!c.dev('R1').g.routing6 || c.fail('R1 no se anuncia en la red.')) && auto(c, 'PC1', P + '11:') && auto(c, 'PC2', P + '11:'), hints: ['Las PC ya están en automático y esperan un anuncio.', 'En configuración global: ipv6 unicast-routing.'] },
      { text: 'Agrega la ruta predeterminada hacia el proveedor, por su dirección de enlace local.', check: c => c.via('R1', '2001:db8:80::10')?.nh === 'fe80::2' || c.fail('R1 no envía a fe80::2 lo que va a Internet.'), hints: ['Con una dirección fe80 hay que nombrar también la interfaz.', 'ipv6 route ::/0 s0/0/0 fe80::2'] },
      { text: 'Verifica con show ipv6 interface brief y show ipv6 route. Después, comprueba que PC1 llega a SRV y a WEB.', check: c => c.did('R1', /^show ipv6 interface brief/) && c.did('R1', /^show ipv6 route/) && p6(c, 'PC1', 'SRV') && p6(c, 'PC1', 'WEB') && p6(c, 'PC2', 'WEB'), hints: ['En la tabla busca la línea ::/0.', 'Las direcciones fe80 no aparecen como redes, y está bien.'] },
    ],
    result: 'Las PC se configuraron solas, llegan a SRV y salen a Internet por fe80::2.',
    sol: [{ on: 'R1', run: 'ipv6 unicast-routing\n' + [up('g0/0', P + '11::1', 'fe80::1'), up('g0/1', P + '100::1', 'fe80::1'), up('s0/0/0', P + 'f1::1', 'fe80::1')].join('\n') + '\nexit\nipv6 route ::/0 s0/0/0 fe80::2' }, { on: 'R1', cmd: 'show ipv6 interface brief\nshow ipv6 route' }],
    why: 'Las direcciones solas no alcanzan. Hasta ejecutar ipv6 unicast-routing, R1 contesta al ping y se queda callado: no anuncia el prefijo y no reenvía.\nLa ruta predeterminada usa la dirección de enlace local del vecino. Tiene una ventaja: si el proveedor cambia los números del enlace, la ruta sigue siendo correcta. A cambio, hay que decir la interfaz, porque un fe80::2 puede existir en cualquier enlace.',
    errors: [['Escribir la ruta sin la interfaz', 'El router la rechaza: con un fe80 no puede saber por dónde salir.'], ['Corregir una dirección escribiendo otra encima', 'En IPv6 se agrega y quedan las dos. La equivocada se borra con no ipv6 address.']],
    read: ['ipv6-en-un-router-cisco', 'comprobar-ipv6-en-un-router', 'solicitud-y-anuncio-de-router'],
  },
  {
    id: '204-avanzado', mod: 204, level: 'avanzado', title: 'Cuatro fallas de una migración', min: 40,
    goal: 'Diagnosticar una red IPv6 de tres sitios en la que cada sitio falla por un motivo distinto.', skills: ['diagnóstico', 'show ipv6 interface', 'rutas con enlace local', 'SLAAC'],
    story: 'Ayer se activó IPv6 en la sede, Lagos y Kano. Hoy nada llega a ninguna parte. Hay cuatro errores: uno en el equipo TI y uno en cada router.\nEl plan es correcto: oficina 11, Lagos 61, Kano 62; todas dentro de 2001:db8:50::/48. En cada enlace entre routers, SEDE es fe80::1 y la sucursal, fe80::2. Hacia los equipos, todos los routers son fe80::1.',
    topo: { dev: 'TI pc 90 230;SEDE router 270 230;LAGOS router 500 110;KANO router 500 350;LAG pc 700 110;KAN pc 700 350', wire: 'SEDE:g0/0 TI;SEDE:g0/1 LAGOS:g0/1;SEDE:g0/2 KANO:g0/2;LAGOS:g0/0 LAG;KANO:g0/0 KAN', cfg: {
      TI: `ip6 ${P}11::21/64\ngw6 fe80::11`, LAG: 'ip6 auto', KAN: 'ip6 auto',
      SEDE: 'ipv6 unicast-routing\n' + [up('g0/0', P + '11::1', 'fe80::1'), up('g0/1', P + 'f1::1', 'fe80::1'), up('g0/2', P + 'f2::1', 'fe80::1')].join('\n') + `\nexit\nipv6 route ${P}61::/64 g0/2 fe80::2\nipv6 route ${P}62::/64 g0/2 fe80::2`,
      LAGOS: [up('g0/0', P + '61::1', 'fe80::1'), up('g0/1', P + 'f1::2', 'fe80::2')].join('\n') + '\nexit\nipv6 route ::/0 g0/1 fe80::1',
      KANO: 'ipv6 unicast-routing\n' + [up('g0/0', P + '26::1', 'fe80::1'), up('g0/2', P + 'f2::2', 'fe80::2')].join('\n') + '\nexit\nipv6 route ::/0 g0/2 fe80::1' } },
    tasks: [
      { text: 'Consigue que TI llegue a su router por la dirección global, 2001:db8:50:11::1, y que use la puerta de enlace correcta.', check: c => (c.dev('TI').g.gw6 === 'fe80::1' || (!!c.dev('TI').ifs[0].auto6) || c.fail('La puerta de enlace de TI no es la de SEDE.')) && c.ping('TI', P + '11::1') && c.ping('TI', P + 'f1::1'), hints: ['A su router llega. ¿Y a la otra interfaz de SEDE, 2001:db8:50:f1::1?', 'Compara la puerta de enlace de TI con la dirección de enlace local de SEDE en Gi0/0.'] },
      { text: 'Consigue que LAG forme una dirección global.', check: c => auto(c, 'LAG', P + '61:'), hints: ['LAG solo tiene fe80. ¿Quién debería anunciarle el prefijo?', 'En LAGOS, mira show running-config. Las direcciones están bien. Falta una línea que SEDE sí tiene.'] },
      { text: 'Corrige la red de Kano, sin dejar rastros de la equivocada.', check: c => { const a = c.iface('KANO', 'g0/0')?.ip6 ?? []; return has(c, 'KANO', 'g0/0', P + '62::1') && (a.length === 1 || c.fail('Gi0/0 de KANO conserva también la dirección equivocada.')) && auto(c, 'KAN', P + '62:'); }, hints: ['KAN tiene una dirección global. Compara su cuarto grupo con el plan.', 'Alguien invirtió dos dígitos. Primero no ipv6 address con la dirección mala; después, la buena.'] },
      { text: 'Corrige la ruta hacia Lagos en SEDE.', check: c => (c.via('SEDE', P + '61::10')?.i.n === 'GigabitEthernet0/1' && !c.dev('SEDE').g.statics?.some(r => r.net === P + '61::' && r.ifn === 'GigabitEthernet0/2')) || c.fail('SEDE todavía envía por Gi0/2 lo que va a Lagos.'), hints: ['La dirección fe80::2 existe en dos enlaces: la tienen LAGOS y KANO.', 'La interfaz de la ruta decide a cuál de los dos le llega. Quita la línea con no y escríbela con g0/1.'] },
      { text: 'Comprueba que los tres sitios se comunican.', check: c => p6(c, 'TI', 'LAG') && p6(c, 'TI', 'KAN') && p6(c, 'LAG', 'KAN'), hints: ['Si solo falla la vuelta, mira la ruta ::/0 de la sucursal.'] },
    ],
    result: 'TI, LAG y KAN se comunican por IPv6, cada uno con una dirección de su propia subred.',
    sol: [{ on: 'TI', run: 'gw6 fe80::1' }, { on: 'LAGOS', run: 'ipv6 unicast-routing' }, { on: 'KANO', run: `int g0/0\nno ipv6 address ${P}26::1/64\nipv6 address ${P}62::1/64` }, { on: 'SEDE', run: `no ipv6 route ${P}61::/64 g0/2 fe80::2\nipv6 route ${P}61::/64 g0/1 fe80::2` }],
    why: 'La dirección del equipo ya cuenta la mitad de la historia. Solo fe80: nadie anuncia, y el problema es el router. Una global con la subred equivocada: el router anuncia, y anuncia mal.\nLa ruta era la más escondida. Decía fe80::2, que es correcto, y lo buscaba en el enlace de Kano. Con direcciones de enlace local, la interfaz forma parte de la dirección.',
    errors: [['Escribir a mano la dirección de LAG', 'Tapa el síntoma. LAGOS seguiría sin reenviar IPv6, y LAG tampoco llegaría a la sede.'], ['Agregar la subred 62 sin borrar la 26', 'KANO anunciaría las dos y KAN armaría dos direcciones. Con una de ellas, las respuestas no vuelven.']],
    read: ['comprobar-ipv6-en-un-router', 'casos-ipv6-llega-a-la-sede', 'las-partes-de-una-direccion-global'],
  },
];
