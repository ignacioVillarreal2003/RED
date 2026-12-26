import type { Practice } from './kit';

export const LABS: Practice[] = [
  {
    id: '10-basico', mod: 10, level: 'básico', title: 'La primera conversación en IPv6', min: 15,
    goal: 'Asignar direcciones IPv6 a dos equipos y reconocer la dirección de enlace local.', skills: ['dirección IPv6', 'prefijo /64', 'enlace local'],
    story: 'Un laboratorio quiere probar IPv6 entre dos equipos, antes de tocar el resto. El plan escrito usa la forma completa:\nPC1: 2001:0db8:000a:0000:0000:0000:0000:0010, prefijo /64.\nPC2: 2001:0db8:000a:0000:0000:0000:0000:0020, prefijo /64.\nPara escribir menos, acorta las direcciones.',
    topo: { dev: 'PC1 pc 160 220;S1 switch 370 220;PC2 pc 580 220', wire: 'PC1 S1:f0/1;PC2 S1:f0/2', cfg: {} },
    tasks: [
      { text: 'Configura la dirección IPv6 de PC1.', check: c => c.ip6('PC1') === '2001:db8:a::10' || c.fail(c.ip6('PC1') ? `PC1 tiene ${c.ip6('PC1')}.` : 'PC1 no tiene una dirección IPv6.'), hints: ['En Propiedades, abre la sección IPv6.', 'Quita los ceros a la izquierda de cada grupo y reemplaza la cadena de ceros por ::', 'Queda 2001:db8:a::10/64.'] },
      { text: 'Configura la dirección IPv6 de PC2.', check: c => c.ip6('PC2') === '2001:db8:a::20' || c.fail(c.ip6('PC2') ? `PC2 tiene ${c.ip6('PC2')}.` : 'PC2 no tiene una dirección IPv6.'), hints: ['Es la misma cuenta. Solo cambia el último grupo.'] },
      { text: 'Haz ping de PC1 a PC2 por IPv6 y mira ipconfig /all.', check: c => c.did('PC1', /^ping 2001:db8:a::20/) && c.did('PC1', /^ipconfig \/all/), hints: ['ping 2001:db8:a::20', 'En ipconfig /all aparece otra dirección, que empieza con fe80. El equipo la creó solo.'] },
    ],
    result: 'PC1 recibe respuesta de 2001:db8:a::20. Cada equipo tiene, además, una dirección fe80 de enlace local.',
    sol: [{ on: 'PC1', run: 'ip6 2001:db8:a::10/64' }, { on: 'PC2', run: 'ip6 2001:db8:a::20/64' }, { on: 'PC1', cmd: 'ping 2001:db8:a::20\nipconfig /all' }],
    why: 'Las dos formas escritas son la misma dirección de 128 bits. El prefijo /64 indica que los cuatro primeros grupos son la red, así que los dos equipos son vecinos.\nLa dirección fe80 existe en toda interfaz con IPv6. Sirve para hablar dentro de la red local, incluso antes de tener otra dirección. En «Paso a paso» verás que IPv6 no usa ARP: pregunta con mensajes ICMPv6.',
    errors: [['Escribir :: dos veces', 'No se sabría cuántos ceros van en cada lugar, y la dirección no es válida.'], ['Quitar ceros de la derecha', '000a se acorta a a, pero 0a00 no: sería otro número.']],
    read: ['acortar-direcciones-ipv6', 'hexadecimal-y-hextetos', 'tipos-de-direcciones-ipv6'],
  },
  {
    id: '10-intermedio', mod: 10, level: 'intermedio', title: 'Direcciones que se arman solas', min: 25,
    goal: 'Configurar un router para que los equipos formen su dirección IPv6 a partir del prefijo anunciado.', skills: ['SLAAC', 'anuncio de router', 'IPv6 en IOS'],
    story: 'Una biblioteca abrirá una sala con IPv6. No quiere un servidor que reparta direcciones: bastará con que el router anuncie el prefijo.\nLa sala usa 2001:db8:10::/64 y R1 será 2001:db8:10::1 en Gi0/0. El catálogo está detrás de Gi0/1, en 2001:db8:20::5, y R1 será 2001:db8:20::1 de ese lado.',
    topo: { dev: 'PC1 pc 120 120;PC2 pc 120 320;S1 switch 290 220;R1 router 460 220;CATALOGO server 640 220', wire: 'PC1 S1:f0/1;PC2 S1:f0/2;S1:g0/1 R1:g0/0;R1:g0/1 CATALOGO', cfg: { CATALOGO: 'ip6 2001:db8:20::5/64\ngw6 2001:db8:20::1\nweb Catalogo de libros' } },
    tasks: [
      { text: 'Configura las dos interfaces de R1 y actívalas.', check: c => (['g0/0', 'g0/1'] as const).every((p, k) => { const i = c.iface('R1', p)!, w = ['2001:db8:10::1', '2001:db8:20::1'][k]; return (i.ip6?.some(x => x.a === w && x.len === 64) && i.on) || c.fail(`Revisa ${p}: debe tener ${w}/64 y estar activa.`); }), hints: ['La orden se parece a la de IPv4: ipv6 address, con el prefijo junto a la dirección.', 'interface g0/0, ipv6 address 2001:db8:10::1/64 y no shutdown.'] },
      { text: 'Haz que R1 enrute IPv6 y anuncie su prefijo.', check: c => !!c.dev('R1').g.routing6 || c.fail('R1 todavía no enruta IPv6.'), hints: ['Un router de Cisco no enruta IPv6 ni envía anuncios hasta que se lo pides, en configuración global.', 'La orden es ipv6 unicast-routing.'] },
      { text: 'Pon PC1 y PC2 en automático y abre http://[2001:db8:20::5] desde PC1.', check: c => ['PC1', 'PC2'].every(n => c.ip6(n)?.startsWith('2001:db8:10:') || c.fail(`${n} no formó una dirección con el prefijo de la sala.`)) && c.webOk('PC1', 'http://[2001:db8:20::5]', 'Catalogo') && c.ping('PC2', '2001:db8:20::5'), hints: ['En la sección IPv6 de cada PC, marca «Automática».', 'En una dirección web, IPv6 se escribe entre corchetes para no confundir los dos puntos con el puerto.'] },
    ],
    result: 'Las dos PC tienen direcciones 2001:db8:10: distintas y PC1 abre el catálogo.',
    sol: [{ on: 'R1', run: 'ipv6 unicast-routing\ninterface g0/0\nipv6 address 2001:db8:10::1/64\nno shutdown\ninterface g0/1\nipv6 address 2001:db8:20::1/64\nno shutdown' }, { on: 'PC1', run: 'ip6 auto' }, { on: 'PC2', run: 'ip6 auto' }],
    why: 'El equipo pregunta si hay routers y R1 responde con el prefijo de la red. Con esos 64 bits y otros 64 que calcula a partir de su MAC, el equipo completa su dirección.\nEl anuncio también le dice quién es la puerta de enlace: usa la dirección fe80 del router. Nadie guarda una lista de direcciones entregadas.',
    errors: [['Olvidar ipv6 unicast-routing', 'El router tiene dirección y responde ping, pero no anuncia nada. Las PC se quedan solo con fe80.'], ['Usar un prefijo distinto de /64', 'La parte que calcula el equipo ocupa 64 bits. Con otro tamaño, el mecanismo no funciona.']],
    read: ['tipos-de-direcciones-ipv6', 'una-direccion-que-se-arma-sola', 'casos-ipv6-en-la-practica'],
  },
  {
    id: '10-avanzado', mod: 10, level: 'avanzado', title: 'Doble pila entre dos sedes', min: 40,
    goal: 'Agregar IPv6 a una red que ya funciona con IPv4, sin interrumpirla.', skills: ['doble pila', 'rutas IPv6', 'registros AAAA'],
    story: 'Las sedes NORTE y SUR se comunican por IPv4. Hay que agregar IPv6 en paralelo:\nRed de NORTE: 2001:db8:1::/64. Enlace entre routers: 2001:db8:12::/64. Red de SUR: 2001:db8:2::/64.\nRN usa ::1 en su red y 2001:db8:12::1 en el enlace. RS usa ::1 en su red y 2001:db8:12::2 en el enlace.\nEl servidor PORTAL, en SUR, será 2001:db8:2::80. También es el servidor DNS de todos, y hoy portal.red.test solo tiene un registro A.',
    topo: { dev: 'PC1 pc 100 220;RN router 280 220;RS router 480 220;PORTAL server 660 220', wire: 'PC1 RN:g0/0;RN:g0/1 RS:g0/1;RS:g0/0 PORTAL', cfg: { PC1: 'ip 10.1.0.10/24\ngw 10.1.0.1\ndns 10.2.0.80', PORTAL: 'ip 10.2.0.80/24\ngw 10.2.0.1\nweb Portal unico\ndnsd on\nrec portal.red.test A 10.2.0.80', RN: 'int g0/0\nip address 10.1.0.1 255.255.255.0\nno shutdown\nint g0/1\nip address 10.0.12.1 255.255.255.252\nno shutdown\nip route 10.2.0.0 255.255.255.0 10.0.12.2', RS: 'int g0/0\nip address 10.2.0.1 255.255.255.0\nno shutdown\nint g0/1\nip address 10.0.12.2 255.255.255.252\nno shutdown\nip route 10.1.0.0 255.255.255.0 10.0.12.1' } },
    tasks: [
      { text: 'Configura IPv6 en los dos routers: direcciones y enrutamiento. RN debe llegar a 2001:db8:12::2.', check: c => ['RN', 'RS'].every(r => !!c.dev(r).g.routing6 || c.fail(`${r} no enruta IPv6.`)) && c.ping('RN', '2001:db8:12::2') && c.ping('RN', '2001:db8:1::1') && c.ping('RS', '2001:db8:2::1'), hints: ['No quites nada de IPv4. Las dos versiones conviven en la misma interfaz.', 'En cada router: ipv6 unicast-routing y una dirección ipv6 address en Gi0/0 y en Gi0/1.'] },
      { text: 'Da a PORTAL su dirección 2001:db8:2::80 y a PC1 una automática.', check: c => (c.ip6('PORTAL') === '2001:db8:2::80' || c.fail('PORTAL no tiene la dirección pedida.')) && (!!c.ip6('PC1')?.startsWith('2001:db8:1:') || c.fail('PC1 no formó una dirección de su red.')) && c.ping('PORTAL', '2001:db8:2::1'), hints: ['En PORTAL la dirección es fija, con /64 y la puerta de enlace 2001:db8:2::1.', 'En PC1, marca «Automática».'] },
      { text: 'Agrega las rutas IPv6 para que PC1 llegue a PORTAL por IPv6.', check: c => c.ping('PC1', '2001:db8:2::80'), hints: ['Las rutas de IPv4 no sirven para IPv6: son dos tablas separadas.', 'En RN: ipv6 route 2001:db8:2::/64 2001:db8:12::2. RS necesita la ruta de vuelta.'] },
      { text: 'Publica un registro AAAA para portal.red.test y comprueba que IPv4 sigue funcionando.', check: c => { const r = c.dev('PORTAL').g.dnsd!.recs; return (r.some(x => x.n === 'portal.red.test' && x.t === 'AAAA' && x.v === '2001:db8:2::80') || c.fail('Falta el registro AAAA.')) && (r.some(x => x.t === 'A') || c.fail('El registro A desapareció.')) && c.webOk('PC1', 'http://portal.red.test', 'Portal') && c.webOk('PC1', 'http://10.2.0.80', 'Portal'); }, hints: ['En PORTAL, sección Servicio DNS: el mismo nombre, tipo AAAA y la dirección IPv6.'] },
    ],
    result: 'PC1 abre el portal por su nombre, por IPv4 y por IPv6.',
    sol: [{ on: 'RN', run: 'ipv6 unicast-routing\ninterface g0/0\nipv6 address 2001:db8:1::1/64\ninterface g0/1\nipv6 address 2001:db8:12::1/64\nexit\nipv6 route 2001:db8:2::/64 2001:db8:12::2' }, { on: 'RS', run: 'ipv6 unicast-routing\ninterface g0/0\nipv6 address 2001:db8:2::1/64\ninterface g0/1\nipv6 address 2001:db8:12::2/64\nexit\nipv6 route 2001:db8:1::/64 2001:db8:12::1' }, { on: 'PORTAL', run: 'ip6 2001:db8:2::80/64\ngw6 2001:db8:2::1\nrec portal.red.test AAAA 2001:db8:2::80' }, { on: 'PC1', run: 'ip6 auto' }],
    why: 'En doble pila cada equipo tiene las dos versiones y usa la que sirva para cada destino. Nada se traduce: son dos redes lógicas sobre los mismos cables, cada una con sus direcciones y sus rutas.\nEl DNS es lo que hace el cambio invisible. El nombre es el mismo; quien tiene IPv6 pide el registro AAAA y quien no, usa el A.',
    errors: [['Agregar la ruta en un solo router', 'El pedido llega y la respuesta no sabe volver. Pasa igual que en IPv4.'], ['Publicar el registro AAAA antes de que IPv6 funcione', 'Los equipos intentarían primero un camino roto. El registro va al final.']],
    read: ['convivencia-ipv4-ipv6', 'casos-ipv6-en-la-practica', 'tipos-de-direcciones-ipv6'],
  },
];
