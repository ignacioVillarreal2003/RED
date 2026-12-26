import type { Practice } from './kit';

const LAN = '255.255.255.0', P2P = '255.255.255.252', up = (i: string, a: string, m: string) => `int ${i}\nip address ${a} ${m}\nno shutdown`;
export const LABS: Practice[] = [
  {
    id: '203-basico', mod: 203, level: 'básico', title: 'Cuatro equipos, cuatro tablas', min: 20,
    goal: 'Leer la tabla de rutas de un equipo y encontrar en ella por qué no sale de su red.', skills: ['route print', 'ruta predeterminada', 'máscara'],
    story: 'En la oficina de la sede hay cuatro portátiles nuevas. Solo TI abre la página del servidor, 10.50.100.5. Las otras tres imprimen sin problemas y no llegan más lejos.\nLa red de la oficina es 10.50.11.0/24, y R1 es la .1. Cada portátil tiene un error distinto.',
    topo: { dev: 'TI laptop 90 80;MUSA laptop 90 190;ANA laptop 90 300;LEO laptop 90 410;IMP printer 330 420;S2 switch 330 240;R1 router 530 240;SRV server 740 240', wire: 'TI S2:f0/1;MUSA S2:f0/2;ANA S2:f0/3;LEO S2:f0/4;IMP S2:f0/5;R1:g0/0 S2:g0/1;R1:g0/1 SRV', cfg: {
      TI: 'ip 10.50.11.21/24\ngw 10.50.11.1', MUSA: 'ip 10.50.11.22/24', ANA: 'ip 10.50.11.23/24\ngw 10.50.11.30', LEO: 'ip 10.50.11.24/16\ngw 10.50.11.1', IMP: 'ip 10.50.11.30/24\ngw 10.50.11.1', SRV: 'ip 10.50.100.5/24\ngw 10.50.100.1\nweb Sede', R1: up('g0/0', '10.50.11.1', LAN) + '\n' + up('g0/1', '10.50.100.1', LAN) } },
    tasks: [
      { text: 'Mira la tabla de TI con route print. Es la que funciona, y te sirve de modelo.', check: c => c.did('TI', /^(route print|netstat -r)/), hints: ['Abre la terminal de TI y escribe route print.', 'Busca dos líneas: la de su red y la que empieza con 0.0.0.0.'] },
      { text: 'Mira la tabla de MUSA, ANA y LEO, y compárala con la de TI antes de cambiar nada.', check: c => ['MUSA', 'ANA', 'LEO'].every(n => c.did(n, /^(route print|netstat -r)/)), hints: ['En una falta una línea. En otra, la línea nombra a un equipo que no enruta. En la tercera, la red es más grande de lo que debería.'] },
      { text: 'Corrige MUSA.', check: c => c.ping('MUSA', 'SRV') && c.ping('MUSA', 'IMP'), hints: ['Sin la línea 0.0.0.0 no sabe a quién entregarle lo que va afuera.', 'En sus propiedades, completa la puerta de enlace: 10.50.11.1.'] },
      { text: 'Corrige ANA.', check: c => c.ping('ANA', 'SRV') && c.ping('ANA', 'IMP'), hints: ['¿De quién es la dirección 10.50.11.30?'] },
      { text: 'Corrige LEO.', check: c => c.is('LEO', '10.50.11.24/24') && c.ping('LEO', 'SRV'), hints: ['Con esa máscara, su línea «En vínculo» también cubre 10.50.100.5.', 'Busca al servidor en su propio cable. La máscara de la oficina es 255.255.255.0.'] },
    ],
    result: 'Las cuatro tablas tienen la misma forma y los cuatro equipos llegan a SRV.',
    sol: [{ on: 'TI', cmd: 'route print' }, { on: 'MUSA', cmd: 'route print' }, { on: 'ANA', cmd: 'route print' }, { on: 'LEO', cmd: 'route print' }, { on: 'MUSA', run: 'gw 10.50.11.1' }, { on: 'ANA', run: 'gw 10.50.11.1' }, { on: 'LEO', run: 'ip 10.50.11.24/24\ngw 10.50.11.1' }],
    why: 'Las tres quejas eran iguales y las tres causas, distintas. El ping no las distingue; la tabla, sí.\nA MUSA le faltaba la ruta predeterminada. ANA la tenía, y apuntaba a una impresora. A LEO no le faltaba nada: su máscara hacía parecer local a un servidor remoto, así que nunca consultaba a R1.',
    errors: [['Cambiar la puerta de enlace de LEO', 'Estaba bien. El paquete no llegaba a usarla, porque la línea de su propia red ganaba primero.'], ['Dar por sana la red porque la impresora responde', 'La impresora es local. No prueba nada sobre la salida.']],
    read: ['la-tabla-de-un-host', 'la-ruta-predeterminada-del-host', 'los-tres-destinos-de-un-host'],
  },
  {
    id: '203-intermedio', mod: 203, level: 'intermedio', title: 'Tres rutas mal escritas', min: 30,
    goal: 'Encontrar errores en rutas estáticas leyendo las tablas de varios routers.', skills: ['show ip route', 'tracert', 'siguiente salto', 'máscara'],
    story: 'Alguien configuró las rutas de noche y con apuro. Desde TI se llega a LAG1, en Lagos. No se llega a LAG2, que está en la misma red que LAG1, ni a KAN, en Kano.\nLas interfaces están bien. La red de Lagos es 10.61.0.0/24 y la de Kano, 10.62.0.0/24. Hay tres rutas con error, repartidas en dos routers.',
    topo: { dev: 'TI pc 80 230;SEDE router 270 230;LAGOS router 480 110;KANO router 480 350;S7 switch 630 110;LAG1 pc 790 60;LAG2 pc 790 180;KAN pc 680 350', wire: 'SEDE:g0/0 TI;SEDE:g0/1 LAGOS:g0/1;SEDE:g0/2 KANO:g0/2;LAGOS:g0/0 S7:g0/1;LAG1 S7:f0/1;LAG2 S7:f0/2;KANO:g0/0 KAN', cfg: {
      TI: 'ip 10.50.11.21/24\ngw 10.50.11.1', LAG1: 'ip 10.61.0.10/24\ngw 10.61.0.1', LAG2: 'ip 10.61.0.200/24\ngw 10.61.0.1', KAN: 'ip 10.62.0.10/24\ngw 10.62.0.1',
      SEDE: [up('g0/0', '10.50.11.1', LAN), up('g0/1', '10.69.1.1', P2P), up('g0/2', '10.69.2.1', P2P), 'exit\nip route 10.61.0.0 255.255.255.128 10.69.1.2\nip route 10.62.0.0 255.255.255.0 10.69.1.2'].join('\n'),
      LAGOS: [up('g0/0', '10.61.0.1', LAN), up('g0/1', '10.69.1.2', P2P), 'exit\nip route 0.0.0.0 0.0.0.0 10.69.1.1'].join('\n'), KANO: [up('g0/0', '10.62.0.1', LAN), up('g0/2', '10.69.2.2', P2P), 'exit\nip route 0.0.0.0 0.0.0.0 10.69.2.5'].join('\n') } },
    tasks: [
      { text: 'Sigue con tracert, desde TI, el camino hacia KAN (10.62.0.10).', check: c => c.did('TI', /^tracert .*10\.62\.0\.10/, false), hints: ['Fíjate en si se repite alguna dirección.', 'Con Ctrl+C lo detienes.'] },
      { text: 'Mira las tablas de SEDE y de KANO.', check: c => c.did('SEDE', /^show ip route/) && c.did('KANO', /^show ip route/), hints: ['En KANO, compara show ip route con show running-config. ¿Está todo lo que se escribió?'] },
      { text: 'Corrige en SEDE la ruta hacia Kano, sin dejar la equivocada.', check: c => c.via('SEDE', '10.62.0.10')?.nh === '10.69.2.2' && !c.dev('SEDE').g.statics?.some(r => r.net === '10.62.0.0' && r.via === '10.69.1.2') || c.fail('SEDE todavía entrega a Lagos lo que va a Kano.'), hints: ['Primero, no ip route con la línea exacta. Después, la correcta.', 'Kano es 10.69.2.2.'] },
      { text: 'Corrige la ruta predeterminada de KANO.', check: c => c.via('KANO', '10.50.11.21')?.nh === '10.69.2.1' ? c.ping('TI', 'KAN') : c.fail('KANO no tiene una ruta utilizable hacia la sede.'), hints: ['La red del enlace es 10.69.2.0/30. ¿Qué direcciones contiene?', 'Solo la .1 y la .2 son de equipos. 10.69.2.5 está en otra red, y por eso la ruta no figura en la tabla.'] },
      { text: 'Consigue que TI llegue también a LAG2.', check: c => c.pings('TI>LAG1', 'TI>LAG2') && (c.dev('SEDE').g.statics?.some(r => r.net === '10.61.0.0' && r.len === 24) || c.fail('Falta una ruta que cubra toda la red de Lagos, 10.61.0.0/24.')), hints: ['LAG1 termina en 10 y LAG2, en 200. ¿Hasta qué número llega la ruta de SEDE?', '255.255.255.128 cubre solo de .0 a .127.'] },
    ],
    result: 'TI llega a LAG1, a LAG2 y a KAN, y ninguna ruta sobra.',
    sol: [{ on: 'TI', cmd: 'tracert 10.62.0.10' }, { on: 'SEDE', cmd: 'show ip route' }, { on: 'KANO', cmd: 'show ip route' }, { on: 'SEDE', run: 'no ip route 10.62.0.0 255.255.255.0 10.69.1.2\nip route 10.62.0.0 255.255.255.0 10.69.2.2\nno ip route 10.61.0.0 255.255.255.128 10.69.1.2\nip route 10.61.0.0 255.255.255.0 10.69.1.2' }, { on: 'KANO', run: 'no ip route 0.0.0.0 0.0.0.0 10.69.2.5\nip route 0.0.0.0 0.0.0.0 10.69.2.1' }],
    why: 'Una ruta estática tiene tres datos, y cada error de esta práctica estaba en uno o en su relación con los demás.\nUn siguiente salto que existe y no es el correcto produce un bucle: SEDE enviaba a LAGOS, y LAGOS devolvía a SEDE. Uno que no es alcanzable deja la ruta fuera de la tabla, sin avisar. Y una máscara demasiado larga deja afuera a la mitad de los equipos.',
    errors: [['Agregar la ruta correcta sin quitar la mala', 'Las dos empatan y el router reparte el tráfico. Algunas conexiones funcionan y otras no, que es peor de diagnosticar.'], ['Buscar el problema de LAG2 en LAG2', 'Su configuración es igual a la de LAG1. Si dos vecinos se comportan distinto desde lejos, mira la máscara de la ruta.']],
    read: ['rutas-estaticas-paso-a-paso', 'leer-show-ip-route', 'casos-las-tablas-de-la-sede'],
  },
  {
    id: '203-avanzado', mod: 203, level: 'avanzado', title: 'La mudanza a OSPF', min: 45,
    goal: 'Reemplazar rutas estáticas por OSPF, compartir la salida a Internet y demostrar que la red se recupera sola.', skills: ['OSPF', 'distancia administrativa', 'ruta predeterminada anunciada', 'convergencia'],
    story: 'La sede, Lagos y Kano forman un triángulo, y solo se usan dos de sus lados: las rutas estáticas no conocen el tercero. Cuando se corta un enlace, una sucursal queda aislada con un camino libre al lado.\nLa única salida a Internet está en SEDE, hacia 203.0.113.1. Todas las redes internas empiezan con 10.',
    topo: { dev: 'TI pc 90 230;SEDE router 270 230;ISP router 270 70;WEB server 90 70;LAGOS router 520 110;KANO router 520 350;LAG pc 720 110;KAN pc 720 350', wire: 'SEDE:g0/0 TI;SEDE:s0/0/0 ISP:s0/0/0 serial;ISP:g0/0 WEB;SEDE:g0/1 LAGOS:g0/1;SEDE:g0/2 KANO:g0/2;LAGOS:g0/2 KANO:g0/1;LAGOS:g0/0 LAG;KANO:g0/0 KAN', cfg: {
      TI: 'ip 10.50.11.21/24\ngw 10.50.11.1', LAG: 'ip 10.61.0.10/24\ngw 10.61.0.1', KAN: 'ip 10.62.0.10/24\ngw 10.62.0.1', WEB: 'ip 198.51.100.10/24\ngw 198.51.100.1\nweb Internet',
      SEDE: [up('g0/0', '10.50.11.1', LAN), up('g0/1', '10.69.1.1', P2P), up('g0/2', '10.69.2.1', P2P), 'int s0/0/0\nip address 203.0.113.2 255.255.255.252\nclock rate 2000000\nno shutdown\nexit\nip route 10.61.0.0 255.255.255.0 10.69.1.2\nip route 10.62.0.0 255.255.255.0 10.69.2.2\nip route 0.0.0.0 0.0.0.0 203.0.113.1'].join('\n'),
      LAGOS: [up('g0/0', '10.61.0.1', LAN), up('g0/1', '10.69.1.2', P2P), up('g0/2', '10.69.9.1', P2P), 'exit\nip route 0.0.0.0 0.0.0.0 10.69.1.1'].join('\n'), KANO: [up('g0/0', '10.62.0.1', LAN), up('g0/2', '10.69.2.2', P2P), up('g0/1', '10.69.9.2', P2P), 'exit\nip route 0.0.0.0 0.0.0.0 10.69.2.1'].join('\n'),
      ISP: up('s0/0/0', '203.0.113.1', P2P) + '\n' + up('g0/0', '198.51.100.1', LAN) + '\nexit\nip route 10.0.0.0 255.0.0.0 203.0.113.2' } },
    tasks: [
      { text: 'Activa OSPF en SEDE, LAGOS y KANO, en el área 0, para todas las redes internas.', check: c => ['SEDE', 'LAGOS', 'KANO'].every(r => (c.test.dev(r).rt.nbr.size >= 2) || c.fail(`${r} todavía no tiene dos vecinos OSPF.`)), hints: ['router ospf 1 y network 10.0.0.0 0.255.255.255 area 0, en los tres.', 'Comprueba con show ip ospf neighbor: cada uno debe ver a los otros dos.'] },
      { text: 'Haz que SEDE anuncie su ruta predeterminada a las sucursales.', check: c => !!c.dev('SEDE').g.ospf?.def || c.fail('SEDE no comparte su salida a Internet.'), hints: ['En SEDE, dentro de router ospf 1: default-information originate.'] },
      { text: 'Retira las rutas estáticas que ya no hacen falta.', check: c => { const s = c.dev('SEDE').g.statics ?? []; return s.some(r => r.len > 0) ? c.fail('SEDE conserva rutas estáticas hacia las sucursales.') : !s.length ? c.fail('La ruta predeterminada de SEDE sí hace falta: el proveedor no usa OSPF.') : ['LAGOS', 'KANO'].every(r => !c.dev(r).g.statics?.length || c.fail(`${r} conserva una ruta estática.`)); }, hints: ['Mientras existan, tapan a las de OSPF, porque su distancia es menor.', 'Solo una debe quedar: la de SEDE hacia el proveedor.'] },
      { text: 'Comprueba que los tres sitios se comunican y salen a Internet.', check: c => c.pings('TI>LAG', 'TI>KAN', 'LAG>KAN', 'TI>WEB', 'LAG>WEB', 'KAN>WEB'), hints: ['En LAGOS, show ip route debe mostrar una línea que empieza con O*E2.'] },
      { text: 'Si se corta el enlace entre SEDE y LAGOS, LAG debe seguir llegando a TI y a WEB.', check: c => { const o = c.cut('SEDE:g0/1'); return c.linked('SEDE', 'LAGOS') && c.also(o, o.pings('LAG>TI', 'LAG>WEB'), 'Sin el enlace entre SEDE y LAGOS'); }, hints: ['Pruébalo: desconecta el cable, espera, mira la tabla de LAGOS y vuelve a conectarlo.', 'Si no funciona, busca una ruta estática olvidada.'] },
      { text: 'Evita que se envíen saludos OSPF hacia las redes de usuarios.', check: c => ['SEDE', 'LAGOS', 'KANO'].every(r => c.dev(r).g.ospf?.passive.includes('GigabitEthernet0/0') || c.fail(`${r} todavía saluda por Gi0/0.`)), hints: ['passive-interface g0/0, dentro de router ospf 1. La red se sigue anunciando.'] },
    ],
    result: 'Los tres sitios se comunican, salen a Internet por la sede y soportan el corte de cualquier lado del triángulo.',
    sol: [
      ...['SEDE', 'LAGOS', 'KANO'].map(on => ({ on, run: 'router ospf 1\nnetwork 10.0.0.0 0.255.255.255 area 0\npassive-interface g0/0' })), { on: 'SEDE', run: 'router ospf 1\ndefault-information originate' },
      { on: 'SEDE', run: 'no ip route 10.61.0.0 255.255.255.0 10.69.1.2\nno ip route 10.62.0.0 255.255.255.0 10.69.2.2' }, { on: 'LAGOS', run: 'no ip route 0.0.0.0 0.0.0.0 10.69.1.1' }, { on: 'KANO', run: 'no ip route 0.0.0.0 0.0.0.0 10.69.2.1' },
    ],
    why: 'El orden importa. Primero se activa OSPF, con las estáticas todavía en uso, y nadie nota nada. Recién cuando los vecinos están completos se retiran las viejas, y las nuevas aparecen en su lugar.\nLa salida a Internet es una sola y la conoce SEDE. Al anunciarla, las sucursales la aprenden junto con el resto, y si cambia el camino hasta SEDE, también cambia su salida.',
    errors: [['Quitar las estáticas antes de activar OSPF', 'La red queda cortada mientras tanto. Si administras los routers a distancia, tu propia conexión también.'], ['Dejar las estáticas «por las dudas»', 'Funcionan hasta el día del corte. Ahí impiden que OSPF use el otro camino.']],
    read: ['enrutamiento-dinamico', 'cuando-cae-un-enlace', 'casos-las-tablas-de-la-sede'],
  },
];
