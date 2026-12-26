import type { Practice } from './kit';

export const LABS: Practice[] = [
  {
    id: '202-basico', mod: 202, level: 'básico', title: 'El plano y la realidad', min: 20,
    goal: 'Comparar un diagrama con la red real, corregir lo que no coincide y dejarlo documentado.', skills: ['vecinos CDP', 'tabla MAC', 'descripciones de puerto'],
    story: 'Halimah recibe este plano de la sala de servidores:\nR1 G0/0 con S1 G0/1.\nS1 G0/2 con S2 G0/1, un enlace Gigabit.\nLos usuarios de S2 se quejan de lentitud. Además, nadie sabe en qué puerto de S2 está la impresora. Los propios equipos pueden contestar las dos cosas.',
    topo: { dev: 'R1 router 400 80;S1 switch 400 230;S2 switch 620 230;WEB server 180 230;ADA pc 560 400;IMPRESORA printer 740 400', wire: 'R1:g0/0 S1:g0/1;WEB S1:f0/1;S1:f0/24 S2:f0/24 cross;ADA S2:f0/4;IMPRESORA S2:f0/17', cfg: {
      WEB: 'ip 10.50.10.11/24\ngw 10.50.10.1\nweb Intranet', ADA: 'ip 10.50.10.21/24\ngw 10.50.10.1', IMPRESORA: 'ip 10.50.10.30/24\ngw 10.50.10.1', R1: 'int g0/0\nip address 10.50.10.1 255.255.255.0\nno shutdown' } },
    tasks: [
      { text: 'Pregunta a S1 qué equipos tiene conectados y por qué puertos.', check: c => c.did('S1', /^show cdp neighbors/), hints: ['Los equipos Cisco se anuncian a sus vecinos con CDP.', 'En S1: enable y después show cdp neighbors. La segunda columna es el puerto propio; la última, el del vecino.'] },
      { text: 'Mueve el enlace entre S1 y S2 a los puertos que indica el plano.', check: c => { const l = c.link('S1', 'S2'); return !!l && (([l.a, l.b].every(e => /^GigabitEthernet0\/[12]$/.test(e.i)) && c.iface('S1', 'g0/2')!.n === (l.a.d === c.dev('S1').id ? l.a.i : l.b.i) && c.iface('S2', 'g0/1')!.n === (l.a.d === c.dev('S2').id ? l.a.i : l.b.i)) || c.fail('El cable no está en Gi0/2 de S1 y Gi0/1 de S2.')) && c.linked('S1', 'S2'); }, hints: ['Hoy usa Fa0/24, que es de 100 Mbps.', 'Quita el cable y tiende uno nuevo entre Gi0/2 de S1 y Gi0/1 de S2. Son dos switches: el cruzado sirve siempre.'] },
      { text: 'Descubre en qué puerto de S2 está la impresora y ponle a ese puerto la descripción IMPRESORA.', check: c => { const ok = /impresora/i.test(c.iface('S2', 'f0/17')?.desc ?? ''); if (ok) return true; const bad = c.dev('S2').ifs.find(i => /impresora/i.test(i.desc ?? '')); return c.fail(bad ? `La impresora no está en ${bad.n}. Compara su MAC con la tabla.` : 'Todavía ningún puerto tiene esa descripción.'); }, hints: ['Haz ping a 10.50.10.30 desde ADA para que S2 aprenda la dirección de la impresora.', 'En ADA, arp -a muestra qué MAC tiene 10.50.10.30. Búscala en S2 con show mac address-table.', 'En S2: configure terminal, interface f0/17, description IMPRESORA.'] },
      { text: 'Documenta también el enlace: descripción «Enlace a S2» en Gi0/2 de S1.', check: c => /s2/i.test(c.iface('S1', 'g0/2')?.desc ?? '') || c.fail('Gi0/2 de S1 no tiene una descripción que mencione a S2.'), hints: ['La orden es description, dentro de la interfaz.'] },
      { text: 'Comprueba que ADA llega al servidor web y a la impresora.', check: c => c.pings('ADA>WEB', 'ADA>IMPRESORA') && c.webOk('ADA', 'http://10.50.10.11', 'Intranet'), hints: ['Si moviste bien el cable, no hay que cambiar ninguna dirección.'] },
    ],
    result: 'S1 muestra a S2 en Gi0/2, los puertos tienen descripción y ADA llega a todo.',
    sol: [{ on: 'S1', cmd: 'show cdp neighbors' }, { unwire: 'S1:f0/24' }, { wire: 'S1:g0/2 S2:g0/1 cross' }, { on: 'S2', run: 'int f0/17\ndescription IMPRESORA' }, { on: 'S1', run: 'int g0/2\ndescription Enlace a S2' }],
    why: 'La topología física del plano no era la real. CDP lo mostró sin mirar un solo cable, porque cada equipo le dice al vecino su nombre y su puerto.\nLa impresora no habla CDP. Para ubicarla hizo falta la tabla MAC, que relaciona cada dirección con el puerto por donde llegó. Las descripciones llevan esa información al propio equipo, donde la verá quien venga después.',
    errors: [['Corregir el plano para que diga Fa0/24', 'El plano tenía razón en la intención: ese enlace debía ser Gigabit. Antes de documentar una diferencia, hay que decidir cuál de los dos está mal.'], ['Buscar la impresora con CDP', 'CDP solo muestra equipos que lo usan. Una impresora no se anuncia, y su ausencia no significa que esté desconectada.']],
    read: ['leer-un-diagrama-logico', 'topologia-fisica-y-logica', 'tablas-de-direcciones-mac'],
  },
  {
    id: '202-intermedio', mod: 202, level: 'intermedio', title: 'El último hub', min: 25,
    goal: 'Reconocer un hub sin verlo, reemplazarlo por un switch y recuperar la velocidad.', skills: ['medio compartido', 'tabla MAC', 'velocidad del enlace'],
    story: 'En el aula 1, los alumnos tardan una eternidad en bajar el material. En la oficina, el mismo archivo baja al instante.\nDebajo de una mesa hay una caja que nadie recuerda haber comprado. Un técnico ajustó el puerto de S3 «para que funcionara».',
    topo: { dev: 'S3 switch 360 220;APUNTES server 120 120;OFICINA pc 120 320;CAJA hub 570 220;AL1 laptop 740 90;AL2 laptop 760 220;AL3 laptop 740 350', wire: 'APUNTES S3:g0/1;OFICINA S3:f0/1;CAJA:Ethernet0 S3:f0/5;AL1 CAJA:Ethernet1;AL2 CAJA:Ethernet2;AL3 CAJA:Ethernet3', cfg: {
      APUNTES: 'ip 10.50.100.5/24\nweb Material de clase\nfile clase1.bin 300', OFICINA: 'ip 10.50.100.10/24', AL1: 'ip 10.50.100.21/24', AL2: 'ip 10.50.100.22/24', AL3: 'ip 10.50.100.23/24', S3: 'int f0/5\ndescription Aula 1\nspeed 10' } },
    tasks: [
      { text: 'Mide la descarga desde OFICINA y desde AL1 con curl http://10.50.100.5/clase1.bin.', check: c => c.did('OFICINA', /^curl .*clase1\.bin/) && c.did('AL1', /^curl .*clase1\.bin/), hints: ['Abre la terminal de cada equipo y compara los tiempos.'] },
      { text: 'Haz ping al servidor desde los tres alumnos y mira en S3 la tabla de direcciones MAC.', check: c => c.did('S3', /^show mac[ -]address-table/) && ['AL1', 'AL2', 'AL3'].every(n => c.did(n, /^(ping|curl) /)), hints: ['En S3: enable y show mac address-table.', '¿Cuántas direcciones aparecen en Fa0/5? Un puerto con un solo equipo mostraría una.'] },
      { text: 'Reemplaza la caja por un switch. Los tres alumnos deben quedar conectados a él, y él a Fa0/5 de S3.', check: c => { const sw = c.all('switch').filter(d => d.g.name !== 'S3' && c.net.links.some(l => (l.a.d === d.id || l.b.d === d.id) && [l.a, l.b].some(e => e.d === c.dev('S3').id && e.i === 'FastEthernet0/5'))); if (!sw.length) return c.fail('No hay un switch conectado a Fa0/5 de S3.'); const id = sw[0].id; const out = ['AL1', 'AL2', 'AL3'].find(n => !c.net.links.some(l => [l.a.d, l.b.d].includes(id) && [l.a.d, l.b.d].includes(c.dev(n).id))); return out ? c.fail(`${out} no está conectado al switch nuevo.`) : c.pings('AL1>APUNTES', 'AL2>APUNTES', 'AL3>APUNTES'); }, hints: ['Agrega un switch desde la barra de equipos y conecta los alumnos a sus puertos Fast Ethernet.', 'Para unirlo a Fa0/5 de S3 puedes usar un cable cruzado.'] },
      { text: 'Deja el puerto Fa0/5 de S3 en automático.', check: c => !c.iface('S3', 'f0/5')?.speed || c.fail(`Fa0/5 sigue fijo en ${c.iface('S3', 'f0/5')?.speed} Mbps.`), hints: ['Cambiaste la caja, pero el puerto conserva el ajuste que se hizo para ella.', 'En S3: configure terminal, interface f0/5, speed auto.'] },
      { text: 'Comprueba que AL1 descarga casi tan rápido como OFICINA.', check: c => { const u = 'http://10.50.100.5/clase1.bin', a = c.web('OFICINA', u), b = c.web('AL1', u); return a.ok && b.ok && (b.ms < a.ms * 1.8 || c.fail(`AL1 tarda ${Math.round(b.ms)} ms y OFICINA, ${Math.round(a.ms)} ms.`)); }, hints: ['Si sigue lento, queda algún tramo a 10 Mbps. Míralo con show interfaces status.'] },
    ],
    result: 'Los alumnos bajan el archivo casi tan rápido como la oficina, y ninguno recibe tramas de otro.',
    sol: [{ on: 'OFICINA', cmd: 'curl http://10.50.100.5/clase1.bin' }, { on: 'AL1', cmd: 'curl http://10.50.100.5/clase1.bin' }, { on: 'AL2', cmd: 'ping 10.50.100.5' }, { on: 'AL3', cmd: 'ping 10.50.100.5' }, { on: 'S3', cmd: 'show mac address-table' }, { unwire: 'AL1' }, { unwire: 'AL2' }, { unwire: 'AL3' }, { unwire: 'S3:f0/5' }, { add: 'S4 switch 570 420' }, { wire: 'S4:f0/24 S3:f0/5 cross' }, { wire: 'AL1 S4:f0/1' }, { wire: 'AL2 S4:f0/2' }, { wire: 'AL3 S4:f0/3' }, { on: 'S3', run: 'int f0/5\nspeed auto' }],
    why: 'Varias direcciones MAC en un puerto indican que del otro lado hay un equipo que reparte. Un hub repite cada trama por todos sus puertos, así que los alumnos competían por un único medio.\nLa topología física no cambió: sigue siendo una estrella, con los mismos cables. Cambió la lógica. Y quedaba un resto del pasado: el puerto fijado a 10 Mbps para entenderse con el hub.',
    errors: [['Cambiar el hub y dar el trabajo por terminado', 'El puerto seguía a 10 Mbps. El equipo nuevo se habría adaptado, y la lentitud también.'], ['Creer que varias MAC en un puerto son siempre un problema', 'En un enlace entre switches es lo normal: por ahí se llega a todos los equipos del otro lado.']],
    read: ['repartir-un-medio', 'csma-cd-paso-a-paso', 'switches-ethernet'],
  },
  {
    id: '202-avanzado', mod: 202, level: 'avanzado', title: 'De estrella a malla parcial', min: 35,
    goal: 'Agregar un enlace directo entre dos sucursales y usarlo también como respaldo hacia la sede.', skills: ['topologías WAN', 'enlace serial', 'rutas flotantes'],
    story: 'Lagos y Kano intercambian archivos todo el día, y cada byte pasa por la sede. Hace una semana se cortó el enlace de Lagos y la sucursal quedó cinco horas aislada.\nSe contrató una línea serial directa entre Lagos y Kano. Le corresponde la red 10.69.9.0/30: Lagos usa la .1 y Kano, la .2.\nLa estrella ya funciona, y no hay que romperla.',
    topo: {
      dev: 'SEDE router 420 210;SRV server 420 60;LAGOS router 220 340;KANO router 620 340;WARRI router 680 130;LAG pc 80 440;KAN pc 760 440;WAR pc 820 60',
      wire: 'SEDE:g0/0 SRV;SEDE:s0/0/0 LAGOS:s0/0/0 serial;SEDE:s0/0/1 KANO:s0/0/0 serial;SEDE:g0/2 WARRI:g0/2 fiber 4000;LAGOS:g0/0 LAG;KANO:g0/0 KAN;WARRI:g0/0 WAR',
      cfg: {
        SRV: 'ip 10.60.0.10/24\ngw 10.60.0.1', LAG: 'ip 10.61.0.10/24\ngw 10.61.0.1', KAN: 'ip 10.62.0.10/24\ngw 10.62.0.1', WAR: 'ip 10.63.0.10/24\ngw 10.63.0.1',
        SEDE: 'int g0/0\nip address 10.60.0.1 255.255.255.0\nno shutdown\nint s0/0/0\nip address 10.69.1.1 255.255.255.252\nclock rate 2000000\nno shutdown\nint s0/0/1\nip address 10.69.2.1 255.255.255.252\nclock rate 2000000\nno shutdown\nint g0/2\nip address 10.69.3.1 255.255.255.252\nno shutdown\nip route 10.61.0.0 255.255.255.0 10.69.1.2\nip route 10.62.0.0 255.255.255.0 10.69.2.2\nip route 10.63.0.0 255.255.255.0 10.69.3.2',
        LAGOS: 'int g0/0\nip address 10.61.0.1 255.255.255.0\nno shutdown\nint s0/0/0\nip address 10.69.1.2 255.255.255.252\nno shutdown\nip route 0.0.0.0 0.0.0.0 10.69.1.1',
        KANO: 'int g0/0\nip address 10.62.0.1 255.255.255.0\nno shutdown\nint s0/0/0\nip address 10.69.2.2 255.255.255.252\nno shutdown\nip route 0.0.0.0 0.0.0.0 10.69.2.1',
        WARRI: 'int g0/0\nip address 10.63.0.1 255.255.255.0\nno shutdown\nint g0/2\nip address 10.69.3.2 255.255.255.252\nno shutdown\nip route 0.0.0.0 0.0.0.0 10.69.3.1',
      },
    },
    tasks: [
      { text: 'Comprueba con tracert, desde LAG, por dónde se llega hoy a KAN (10.62.0.10).', check: c => c.did('LAG', /^tracert .*10\.62\.0\.10/), hints: ['Cuenta los routers. Uno de ellos es SEDE, con la dirección 10.69.1.1.'] },
      { text: 'Tiende la línea serial entre LAGOS y KANO, en Serial0/0/1, y configura la red 10.69.9.0/30.', check: c => c.linked('LAGOS', 'KANO') && c.is('LAGOS', '10.69.9.1/30', 's0/0/1') && c.is('KANO', '10.69.9.2/30', 's0/0/1') && c.ping('LAGOS', '10.69.9.2'), hints: ['La máscara de un /30 es 255.255.255.252.', 'En los dos routers: interface s0/0/1, ip address y no shutdown.', 'Si queda up/down, falta el reloj: clock rate 2000000 en el extremo DCE, que es desde donde tendiste el cable.'] },
      { text: 'Haz que el tráfico entre LAG y KAN use el enlace directo, en los dos sentidos.', check: c => { const a = c.path('LAG', 'KAN'), b = c.path('KAN', 'LAG'); return (a.includes('10.69.9.2') || c.fail('De LAG a KAN todavía se pasa por la sede.')) && (b.includes('10.69.9.1') || c.fail('De KAN a LAG todavía se pasa por la sede.')); }, hints: ['Hoy los dos usan su ruta predeterminada. Una ruta más específica le gana.', 'En LAGOS: ip route 10.62.0.0 255.255.255.0 10.69.9.2. En KANO, la ruta equivalente hacia 10.61.0.0.'] },
      { text: 'Si se corta el enlace directo, LAG y KAN deben seguir comunicados.', check: c => { const o = c.cut('LAGOS:s0/0/1'); return c.linked('LAGOS', 'KANO') && c.also(o, o.ping('LAG', 'KAN'), 'Sin el enlace directo'); }, hints: ['No borres las rutas predeterminadas. Cuando la específica desaparece, ellas vuelven a servir.'] },
      { text: 'Si se corta el enlace de Lagos con la sede, LAG debe seguir llegando a SRV a través de KANO.', check: c => { const o = c.cut('LAGOS:s0/0/0'); return c.linked('SEDE', 'LAGOS') && c.also(o, o.ping('LAG', 'SRV'), 'Sin el enlace de Lagos con la sede'); }, hints: ['Hacen falta dos rutas de respaldo: una para ir y otra para volver.', 'En LAGOS, una segunda ruta predeterminada por 10.69.9.2 con distancia 5.', 'En SEDE, una segunda ruta hacia 10.61.0.0/24 por 10.69.2.2, también con distancia 5.'] },
    ],
    result: 'Lagos y Kano hablan directamente, y Lagos llega a la sede aunque se corte cualquiera de sus dos enlaces.',
    sol: [
      { on: 'LAG', cmd: 'tracert 10.62.0.10' }, { wire: 'LAGOS:s0/0/1 KANO:s0/0/1 serial' },
      { on: 'LAGOS', run: 'int s0/0/1\nip address 10.69.9.1 255.255.255.252\nclock rate 2000000\nno shutdown\nexit\nip route 10.62.0.0 255.255.255.0 10.69.9.2\nip route 0.0.0.0 0.0.0.0 10.69.9.2 5' },
      { on: 'KANO', run: 'int s0/0/1\nip address 10.69.9.2 255.255.255.252\nno shutdown\nexit\nip route 10.61.0.0 255.255.255.0 10.69.9.1' },
      { on: 'SEDE', run: 'ip route 10.61.0.0 255.255.255.0 10.69.2.2 5' },
    ],
    why: 'Un cable nuevo cambia la topología física, pero los datos siguen por donde siempre. La topología lógica la definen las rutas: hasta que no las escribiste, la línea directa no servía de nada.\nCon un solo enlace más, la red tiene dos mejoras: un camino corto entre las dos sucursales que más hablan y un respaldo para Lagos. Una malla completa entre los cuatro sitios habría necesitado tres enlaces más, no uno.',
    errors: [['Configurar el respaldo solo en LAGOS', 'La pregunta llega a la sede, y la respuesta intenta volver por el enlace cortado. Un respaldo siempre tiene dos sentidos.'], ['Olvidar la distancia en la ruta de respaldo', 'Las dos rutas predeterminadas quedarían empatadas, y parte del tráfico daría un rodeo por Kano todos los días.']],
    read: ['topologias-de-wan', 'enlaces-punto-a-punto', 'casos-rutas-estaticas'],
  },
];
