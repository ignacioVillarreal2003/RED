import type { Lab, Practice } from './kit';

const P = '2001:db8:50:', up = (i: string, a: string) => `int ${i}\nipv6 address ${a}/64\nipv6 address fe80::1 link-local\nno shutdown`;
const R1 = 'ipv6 unicast-routing\n' + up('g0/0', P + '11::1') + '\n' + up('g0/1', P + '100::1');
const p6 = (c: Lab, a: string, b: string) => { const d = c.ip6(b); return d ? c.ping(a, d) : c.fail(`${b} no tiene una dirección IPv6 global.`); };
/** La tabla de vecinos de un equipo mostró una dirección. */
const saw = (c: Lab, d: string, a: string) => c.net.facts.some(f => f.dev === d && /^(netsh show|show ipv6) neighbors/.test(f.cmd) && f.out?.split('\n').some(l => l.toLowerCase().trim().split(/\s+/)[0] === a)) || c.fail(`La tabla de vecinos de ${d} todavía no mostró ${a}.`);
const SHOW = 'netsh interface ipv6 show neighbors';
export const LABS: Practice[] = [
  {
    id: '205-basico', mod: 205, level: 'básico', title: 'Los vecinos de PC1', min: 20,
    goal: 'Ver cómo se llena la caché de vecinos y qué aparece cuando el destino está en otra red.', skills: ['caché de vecinos', 'netsh', 'solicitud y anuncio de vecino'],
    story: 'La oficina es 2001:db8:50:11::/64 y todo funciona. Vas a mirar lo que no se ve en un ping: a quién le pregunta PC1 y qué anota.\nPC1 termina en ::21, PC2 en ::22 y la impresora IMP en ::30. El servidor SRV es 2001:db8:50:100::5 y está detrás de R1.',
    topo: { dev: 'PC1 pc 100 110;PC2 pc 100 330;S2 switch 290 220;IMP printer 290 400;R1 router 480 220;SRV server 680 220', wire: 'PC1 S2:f0/1;PC2 S2:f0/2;IMP S2:f0/3;R1:g0/0 S2:g0/1;R1:g0/1 SRV', cfg: { PC1: `ip6 ${P}11::21/64\ngw6 fe80::1`, PC2: `ip6 ${P}11::22/64\ngw6 fe80::1`, IMP: `ip6 ${P}11::30/64\ngw6 fe80::1`, SRV: `ip6 ${P}100::5/64\ngw6 fe80::1\nweb Sede`, R1 } },
    tasks: [
      { text: 'Desde PC1, haz ping a PC2 y mira su MAC en la caché de vecinos.', check: c => c.did('PC1', /^ping 2001:db8:50:11::22/) && saw(c, 'PC1', P + '11::22'), hints: ['ping 2001:db8:50:11::22', 'Después: netsh interface ipv6 show neighbors'] },
      { text: 'Mira la caché de PC2. PC1 debe estar ahí, aunque PC2 nunca preguntó por él.', check: c => saw(c, 'PC2', P + '11::21'), hints: ['La solicitud de PC1 ya traía su dirección y su MAC.', 'El mismo comando, en la terminal de PC2.'] },
      { text: 'Desde PC1, haz ping al servidor y vuelve a mirar la caché. ¿A quién anotó?', check: c => { const l = c.net.facts.filter(f => f.dev === 'PC1'), k = l.findIndex(f => f.cmd.startsWith('ping 2001:db8:50:100::5') && f.ok); return k < 0 ? c.fail('Falta el ping de PC1 a 2001:db8:50:100::5.') : l.slice(k).some(f => f.cmd === 'netsh show neighbors' && f.out?.includes('fe80::1')) || c.fail('Mira la caché de PC1 después de ese ping.'); }, hints: ['El servidor está en otra red. PC1 no necesita su MAC.', 'Busca fe80::1 en la lista.'] },
      { text: 'Borra los vecinos de PC1 y haz ping a la impresora en modo «Paso a paso», para ver la solicitud y el anuncio.', check: c => { const l = c.net.facts.filter(f => f.dev === 'PC1'), k = l.map(f => f.cmd).lastIndexOf('netsh delete neighbors'); return k < 0 ? c.fail('Falta borrar los vecinos de PC1.') : l.slice(k).some(f => f.cmd.startsWith('ping 2001:db8:50:11::30') && f.ok) || c.fail('Falta el ping a la impresora después de borrar.'); }, hints: ['netsh interface ipv6 delete neighbors', 'Los mensajes de ND aparecen con el nombre NDP. Mira qué equipos los descartan.'] },
    ],
    result: 'PC1 conoce la MAC de sus vecinos y la de R1. La del servidor no aparece nunca.',
    sol: [{ on: 'PC1', cmd: `ping 2001:db8:50:11::22\n${SHOW}` }, { on: 'PC2', cmd: SHOW }, { on: 'PC1', cmd: `ping 2001:db8:50:100::5\n${SHOW}\nnetsh interface ipv6 delete neighbors\nping 2001:db8:50:11::30` }],
    why: 'La caché une una dirección IPv6 con una MAC, y las MAC solo sirven en el propio enlace. Por eso el servidor no figura: para hablar con él, PC1 necesita la MAC de R1.\nPC2 conoce a PC1 sin haber preguntado porque la solicitud incluye los datos de quien la envía. Así puede contestar enseguida.',
    errors: [['Usar arp -a para ver vecinos IPv6', 'Ese comando muestra solo IPv4. Son dos tablas.'], ['Buscar la MAC del servidor en PC1', 'Está en la tabla de R1, que sí es su vecino.']],
    read: ['a-quien-hay-que-preguntarle', 'pregunta-y-respuesta-entre-vecinos', 'el-paquete-que-espera'],
  },
  {
    id: '205-intermedio', mod: 205, level: 'intermedio', title: 'A quién está llamando', min: 25,
    goal: 'Usar la caché de vecinos para encontrar tres errores de configuración distintos.', skills: ['diagnóstico', 'prefijo', 'puerta de enlace', 'VLAN'],
    story: 'Tres personas de la oficina tienen problemas distintos con IPv6. Sus equipos están configurados a mano.\nANA llega a la impresora y no al servidor. MUSA habla con sus vecinos y no sale de la oficina. SARA no habla con nadie.\nEl plan: oficina 2001:db8:50:11::/64, puerta de enlace fe80::1, todos en la VLAN 11. El servidor SRV es 2001:db8:50:100::5. R1 está bien configurado.',
    topo: { dev: 'ANA pc 90 90;MUSA laptop 90 230;SARA pc 90 370;S2 switch 300 230;IMP printer 300 400;R1 router 490 230;SRV server 690 230', wire: 'ANA S2:f0/1;MUSA S2:f0/2;SARA S2:f0/3;IMP S2:f0/4;R1:g0/0 S2:g0/1;R1:g0/1 SRV', cfg: { ANA: `ip6 ${P}11::21/48\ngw6 fe80::1`, MUSA: `ip6 ${P}11::22/64\ngw6 fe80::11`, SARA: `ip6 ${P}11::23/64\ngw6 fe80::1`, IMP: `ip6 ${P}11::30/64\ngw6 fe80::1`, SRV: `ip6 ${P}100::5/64\ngw6 fe80::1\nweb Sede`, R1,
      S2: 'vlan 11\nname OFICINA\nvlan 12\nname INVITADOS\nint range f0/1-2\nswitchport mode access\nswitchport access vlan 11\nint f0/3\nswitchport mode access\nswitchport access vlan 12\nint f0/4\nswitchport mode access\nswitchport access vlan 11\nint g0/1\nswitchport mode access\nswitchport access vlan 11' } },
    tasks: [
      { text: 'Desde ANA, haz ping a la impresora y al servidor, y mira su caché de vecinos.', check: c => c.did('ANA', /^ping 2001:db8:50:100::5/, false) && c.did('ANA', /^netsh show neighbors/, false), hints: ['netsh interface ipv6 show neighbors', 'El servidor no contesta y R1 no aparece. ¿A quién le preguntó ANA por ese destino?'] },
      { text: 'Corrige a ANA.', check: c => (c.dev('ANA').ifs[0].ip6?.[0]?.len === 64 || c.fail('ANA todavía cree que toda la empresa está en su cable.')) && p6(c, 'ANA', 'SRV') && p6(c, 'ANA', 'IMP'), hints: ['Compara su prefijo con el del plan.', 'Con /48, el servidor le parece un vecino. Cambia el prefijo a /64.'] },
      { text: 'Corrige a MUSA.', check: c => (c.dev('MUSA').g.gw6 === 'fe80::1' || !!c.dev('MUSA').ifs[0].auto6 || c.fail('La puerta de enlace de MUSA no es R1.')) && p6(c, 'MUSA', 'SRV'), hints: ['Haz ping a su puerta de enlace, tal como está escrita. ¿Contesta alguien?', 'R1 es fe80::1.'] },
      { text: 'Averigua por qué nadie contesta a SARA, y corrígelo.', check: c => p6(c, 'SARA', 'IMP') && p6(c, 'SARA', 'SRV'), hints: ['Su configuración es correcta. Las preguntas salen y no llegan.', 'En S2: show vlan brief. ND no cruza de una VLAN a otra.', 'interface f0/3, switchport access vlan 11.'] },
    ],
    result: 'ANA, MUSA y SARA llegan a la impresora y al servidor.',
    sol: [{ on: 'ANA', cmd: `ping 2001:db8:50:11::30\nping 2001:db8:50:100::5\n${SHOW}` }, { on: 'ANA', run: `ip6 ${P}11::21/64` }, { on: 'MUSA', run: 'gw6 fe80::1' }, { on: 'S2', run: 'int f0/3\nswitchport access vlan 11' }],
    why: 'En los tres casos hay una solicitud de vecino sin respuesta. Lo que cambia es por quién se pregunta.\nANA pregunta por un equipo que está en otra red: prefijo equivocado. MUSA pregunta por un router que no existe: puerta de enlace equivocada. SARA pregunta por los correctos y nadie la oye: el problema está en el camino, no en su equipo.',
    errors: [['Cambiar la configuración de SARA', 'Es correcta. Antes de tocar un equipo, comprueba que sus vecinos estén en la misma VLAN.'], ['Agregar rutas en R1 para ANA', 'R1 no recibe nada de ANA para ese destino. Ella no se lo entrega.']],
    read: ['leer-la-tabla-de-vecinos', 'casos-vecinos-que-no-contestan', 'los-filtros-del-que-recibe'],
  },
  {
    id: '205-avanzado', mod: 205, level: 'avanzado', title: 'El vecino desconocido', min: 35,
    goal: 'Seguir a un equipo desde su dirección IPv6 hasta el puerto donde está conectado, a través de dos switches.', skills: ['show ipv6 neighbors', 'tabla MAC', 'EUI-64', 'aislar un puerto'],
    story: 'El proveedor avisa que 2001:db8:50:11::66 envía tráfico sospechoso. Esa dirección no está en el inventario. El equipo sigue conectado en alguna parte de la oficina, detrás de S2 o de S3.\nHay que encontrar su puerto y apagarlo, sin dejar sin red a nadie más. La topología no muestra quién es: solo hay equipos con nombre EQ1 a EQ5, y no se puede entrar en ellos.\nTI, 2001:db8:50:11::21, es tu equipo.',
    topo: { dev: 'R1 router 370 70;S2 switch 230 220;S3 switch 510 220;TI laptop 60 120;EQ1 pc 90 330;EQ2 pc 200 400;EQ3 pc 420 400;EQ4 pc 540 400;EQ5 pc 660 330', wire: 'R1:g0/0 S2:g0/1;S2:g0/2 S3:g0/1;TI S2:f0/1;EQ1 S2:f0/5;EQ2 S2:f0/9;EQ3 S3:f0/3;EQ4 S3:f0/12;EQ5 S3:f0/17', cfg: { R1: 'ipv6 unicast-routing\n' + up('g0/0', P + '11::1'), TI: `ip6 ${P}11::21/64\ngw6 fe80::1`, EQ1: 'ip6 auto', EQ2: 'ip6 auto', EQ3: 'ip6 auto', EQ4: `ip6 ${P}11::66/64\ngw6 fe80::1`, EQ5: 'ip6 auto' } },
    tasks: [
      { text: 'Desde R1, haz ping a la dirección denunciada y averigua su MAC.', check: c => c.did('R1', /^ping 2001:db8:50:11::66/) && c.did('R1', /^show ipv6 neighbors/), hints: ['El ping garantiza que la entrada sea reciente.', 'show ipv6 neighbors. Copia la columna Link-layer Addr.'] },
      { text: 'Sigue esa MAC por las tablas de los dos switches.', check: c => c.did('S2', /^show mac.address-table/) && c.did('S3', /^show mac.address-table/), hints: ['En S2, la MAC aparece en Gi0/2. Ese puerto lleva a otro switch: hay que seguir allí.', 'En S3, show mac address-table la muestra en un puerto Fa.'] },
      { text: 'Apaga solamente el puerto de ese equipo.', check: c => { const off = (d: string, i: string) => !c.iface(d, i)?.on; return off('S2', 'g0/2') || off('S3', 'g0/1') ? c.fail('Apagaste el enlace entre los switches: quedaron todos sin red.') : off('S3', 'f0/12') || c.fail('El equipo denunciado todavía tiene red.'); }, hints: ['En S3: interface con el puerto que encontraste, y shutdown.'] },
      { text: 'Comprueba desde TI que la dirección ya no contesta y que los demás siguen conectados.', check: c => c.noPing('TI', P + '11::66') && ['EQ1', 'EQ2', 'EQ3', 'EQ5'].every(x => p6(c, 'TI', x)) && c.did('TI', /^ping 2001:db8:50:11::66/, false), hints: ['Haz ping a 2001:db8:50:11::66 desde TI. Esta vez el fallo es buena señal.'] },
    ],
    result: 'El puerto Fa0/12 de S3 está apagado, 2001:db8:50:11::66 no contesta y el resto de la oficina funciona.',
    sol: [{ on: 'R1', cmd: 'ping 2001:db8:50:11::66\nshow ipv6 neighbors' }, { on: 'S2', cmd: 'show mac address-table' }, { on: 'S3', cmd: 'show mac address-table' }, { on: 'S3', run: 'int f0/12\nshutdown' }, { on: 'TI', cmd: 'ping 2001:db8:50:11::66' }],
    why: 'Cada tabla sabe una parte. R1 une la dirección IPv6 con una MAC. El switch une esa MAC con un puerto. Si el puerto lleva a otro switch, la búsqueda sigue ahí.\nLa pista dura poco: las entradas vencen. Por eso muchas empresas guardan las dos tablas cada pocos minutos, y pueden responder quién tenía una dirección la semana pasada.',
    errors: [['Apagar Gi0/2 en S2', 'Es el enlace con S3. Dejaría sin red a tres equipos para detener a uno.'], ['Buscar la dirección IPv6 en el switch', 'Un switch de capa 2 no la conoce. Solo anota direcciones MAC.']],
    read: ['leer-la-tabla-de-vecinos', 'nd-mas-alla-de-la-pregunta', 'la-cache-de-vecinos'],
  },
];
