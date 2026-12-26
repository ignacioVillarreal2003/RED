import type { Practice } from './kit';

export const LABS: Practice[] = [
  {
    id: '13-basico', mod: 13, level: 'básico', title: 'La pregunta antes del mensaje', min: 15,
    goal: 'Ver cómo ARP averigua una dirección MAC y cómo queda guardada en cada equipo.', skills: ['ARP', 'tabla ARP', 'difusión'],
    story: 'En una sala hay tres computadoras y una impresora nueva, IMP, en 192.168.13.50. El inventario pide anotar la dirección MAC de la impresora, pero la etiqueta quedó contra la pared.\nNo hace falta moverla. La red puede averiguarla. Además, PC2 necesita imprimir y nadie le configuró la dirección: debe ser 192.168.13.12, con máscara 255.255.255.0.',
    topo: { dev: 'S1 switch 380 220;PC1 pc 180 100;PC2 pc 180 340;PC3 pc 580 100;IMP printer 580 340', wire: 'PC1 S1:f0/1;PC2 S1:f0/2;PC3 S1:f0/3;IMP S1:f0/4', cfg: { PC1: 'ip 192.168.13.11/24', PC3: 'ip 192.168.13.13/24', IMP: 'ip 192.168.13.50/24' } },
    tasks: [
      { text: 'Desde PC1, comunícate con la impresora y mira su MAC en la tabla ARP.', check: c => { const f = c.net.facts.filter(x => x.dev === 'PC1' && x.cmd === 'arp -a' && x.out?.includes('192.168.13.50')); return f.length > 0 || c.fail('La tabla ARP de PC1 todavía no mostró la impresora.'); }, hints: ['La tabla solo tiene equipos con los que PC1 habló hace poco.', 'Haz ping a 192.168.13.50 y después arp -a.'] },
      { text: 'Configura PC2 y comprueba que llega a la impresora.', check: c => c.is('PC2', '192.168.13.12/24') && c.ping('PC2', 'IMP'), hints: ['Solo hacen falta la dirección y la máscara. Todos están en la misma red.'] },
      { text: 'Borra la tabla ARP de PC1 con arp -d, vuelve a hacer ping y observa la pregunta en modo «Paso a paso».', check: c => { const l = c.net.facts.filter(x => x.dev === 'PC1'), k = l.findIndex(x => x.cmd === 'arp -d'); return k < 0 ? c.fail('Falta borrar la tabla con arp -d.') : l.slice(k).some(x => x.cmd.startsWith('ping 192.168.13.50') && x.ok) || c.fail('Falta el ping después de borrar la tabla.'); }, hints: ['Pasa a «Paso a paso», escribe arp -d y el ping, y avanza un paso por vez.', 'La pregunta ARP llega a todos. Solo la impresora responde, y lo hace directamente a PC1.', 'Para terminar el ping más rápido, vuelve a «Tiempo real».'] },
    ],
    result: 'La tabla de PC1 muestra 192.168.13.50 con su dirección MAC, y PC2 llega a la impresora.',
    sol: [{ on: 'PC1', cmd: 'ping 192.168.13.50\narp -a' }, { on: 'PC2', run: 'ip 192.168.13.12/24' }, { on: 'PC1', cmd: 'arp -d\nping 192.168.13.50' }],
    why: 'Una trama de Ethernet necesita la MAC del destino, pero PC1 solo conoce la IP. ARP pregunta a todos: ¿quién tiene 192.168.13.50? Contesta únicamente la dueña.\nPC1 guarda la respuesta por un tiempo para no repetir la pregunta en cada paquete. La impresora también anota a PC1, porque el dato venía en la pregunta.',
    errors: [['Buscar la MAC de un equipo de otra red', 'ARP no cruza routers. Verías la MAC de la puerta de enlace.'], ['Creer que la tabla vacía es una falla', 'Se llena sola con el uso y se vacía con el tiempo.']],
    read: ['como-funciona-arp', 'difusion-ethernet', 'un-grito-y-una-respuesta'],
  },
  {
    id: '13-intermedio', mod: 13, level: 'intermedio', title: 'Dos equipos, una dirección', min: 25,
    goal: 'Descubrir un conflicto de direcciones IP comparando tablas ARP y MAC.', skills: ['conflicto de IP', 'tabla MAC', 'diagnóstico'],
    story: 'Los usuarios abren http://192.168.3.10 y a veces ven la página de Sueldos y a veces la de otra cosa. SUELDOS es el servidor legítimo. Alguien conectó otro equipo con la misma dirección.\nLa política dice que las direcciones .10 a .20 son para servidores, y de la .100 en adelante, para el resto. Hay que encontrar al intruso y darle una dirección correcta. No se puede tocar SUELDOS.',
    topo: { dev: 'S1 switch 380 220;SUELDOS server 380 70;PC1 pc 150 110;PC2 pc 150 330;DEMO server 610 110;PC3 pc 610 330', wire: 'SUELDOS S1:f0/1;PC1 S1:f0/5;PC2 S1:f0/6;DEMO S1:f0/9;PC3 S1:f0/14', cfg: { SUELDOS: 'ip 192.168.3.10/24\nweb Sueldos', PC1: 'ip 192.168.3.101/24', PC2: 'ip 192.168.3.102/24', PC3: 'ip 192.168.3.103/24', DEMO: 'ip 192.168.3.10/24\nweb Demo de ventas' } },
    tasks: [
      { text: 'Desde PC1, haz ping a 192.168.3.10 y mira con arp -a qué MAC contestó.', check: c => c.did('PC1', /^ping 192\.168\.3\.10\b/) && c.did('PC1', /^arp -a/), hints: ['Una IP que cambia de MAC de una consulta a la siguiente es señal de conflicto.'] },
      { text: 'Busca en S1 en qué puertos están los equipos que usan esa dirección.', check: c => c.did('S1', /^show mac.address-table/), hints: ['En S1: enable y show mac address-table. Compara las MAC con las tablas ARP.', 'Un equipo en conflicto también muestra una marca roja, y su ipconfig lo dice.'] },
      { text: 'Da al equipo intruso una dirección permitida y comprueba que todos ven la página de Sueldos.', check: c => { const x = c.ip('DEMO'); return !x ? c.fail('DEMO no tiene dirección.') : x === '192.168.3.10' ? c.fail('Dos equipos siguen usando 192.168.3.10.') : !x.startsWith('192.168.3.') || +x.split('.')[3] < 100 ? c.fail(`${x} no cumple la política.`) : ['101', '102', '103'].some(n => x.endsWith('.' + n)) ? c.fail(`${x} ya está en uso.`) : c.is('SUELDOS', '192.168.3.10/24') && ['PC1', 'PC2', 'PC3'].every(n => c.webOk(n, 'http://192.168.3.10', 'Sueldos')) && c.ping('PC1', 'DEMO'); }, hints: ['Las direcciones .101 a .103 ya están ocupadas.', 'Por ejemplo, 192.168.3.110 con máscara 255.255.255.0 en DEMO.'] },
    ],
    result: 'Las tres PC ven «Sueldos» y las marcas de conflicto desaparecen.',
    sol: [{ on: 'PC1', cmd: 'ping 192.168.3.10\narp -a' }, { on: 'S1', cmd: 'show mac address-table' }, { on: 'DEMO', run: 'ip 192.168.3.110/24' }],
    why: 'ARP confía en quien responde. Si dos equipos contestan por la misma IP, cada computadora se queda con la última respuesta que recibió. Por eso la falla era intermitente y distinta para cada usuario.\nAl configurar una dirección, los equipos la anuncian. Si otro ya la usa, contesta, y así se detecta el conflicto. El aviso ayuda, pero la tabla MAC del switch es la que dice en qué puerto está cada uno.',
    errors: [['Cambiar la dirección del servidor legítimo', 'El intruso seguiría usando una dirección reservada, y habría que avisar a todos los usuarios.'], ['Borrar la tabla ARP y darlo por resuelto', 'El problema vuelve con la próxima pregunta. Borrar la tabla solo limpia la consecuencia.']],
    read: ['como-funciona-arp', 'casos-leer-tablas-arp', 'arp-mas-alla-de-la-pregunta'],
  },
  {
    id: '13-avanzado', mod: 13, level: 'avanzado', title: 'La entrada que nadie recordaba', min: 30,
    goal: 'Encontrar entradas ARP estáticas equivocadas en un equipo y en un router.', skills: ['ARP estático', 'diagnóstico en IOS', 'diferencia entre local y remoto'],
    story: 'Ayer cambiaron la placa de red del servidor ARCHIVO, 10.13.2.10. Desde entonces no responde a nadie de la red de usuarios. El técnico jura que el servidor funciona: AUDIT, que está en la misma red, lo abre sin problemas.\nHace meses, alguien fijó entradas ARP a mano «para mayor seguridad». Una quedó en R1. Hay otra en PC2, y por ella esa computadora no llega ni a su puerta de enlace.',
    topo: { dev: 'PC1 pc 90 110;PC2 pc 90 330;S1 switch 240 220;R1 router 400 220;S2 switch 550 220;ARCHIVO server 700 110;AUDIT pc 700 330', wire: 'PC1 S1:f0/1;PC2 S1:f0/2;S1:g0/1 R1:g0/0;R1:g0/1 S2:g0/1;ARCHIVO S2:f0/1;AUDIT S2:f0/2', cfg: { PC1: 'ip 10.13.1.11/24\ngw 10.13.1.1', PC2: 'ip 10.13.1.12/24\ngw 10.13.1.1\narp 10.13.1.1 00a1.b2c3.0001', ARCHIVO: 'ip 10.13.2.10/24\ngw 10.13.2.1\nweb Archivo historico', AUDIT: 'ip 10.13.2.20/24\ngw 10.13.2.1', R1: 'int g0/0\nip address 10.13.1.1 255.255.255.0\nno shutdown\nint g0/1\nip address 10.13.2.1 255.255.255.0\nno shutdown\narp 10.13.2.10 00a1.b2c3.d4e5 arpa' } },
    tasks: [
      { text: 'Mira la tabla ARP de R1 y busca la entrada de 10.13.2.10.', check: c => c.did('R1', /^show (ip )?arp/), hints: ['En R1, en modo privilegiado: show ip arp.', 'Las entradas aprendidas tienen edad, en minutos. Las fijas muestran un guion.', 'Compárala con la MAC que ve AUDIT con arp -a.'] },
      { text: 'Corrige R1 para que PC1 abra http://10.13.2.10.', check: c => c.webOk('PC1', 'http://10.13.2.10', 'Archivo'), hints: ['La entrada fija apunta a la placa que ya no existe.', 'Bórrala en configuración global, repitiendo la orden con no: no arp 10.13.2.10 00a1.b2c3.d4e5 arpa.', 'También se ve en show running-config.'] },
      { text: 'Corrige PC2 para que llegue a su puerta de enlace y a ARCHIVO.', check: c => c.ping('PC2', '10.13.1.1') && c.webOk('PC2', 'http://10.13.2.10', 'Archivo'), hints: ['Mira arp -a en PC2 y fíjate en el tipo de cada entrada.', 'arp -d borra la tabla, incluidas las entradas fijas.'] },
    ],
    result: 'PC1 y PC2 abren «Archivo historico», y las tablas ARP solo tienen entradas aprendidas.',
    sol: [{ on: 'R1', cmd: 'show ip arp' }, { on: 'R1', run: 'no arp 10.13.2.10 00a1.b2c3.d4e5 arpa' }, { on: 'PC2', cmd: 'arp -d' }],
    why: 'Una entrada estática no se pregunta ni vence. Protege contra respuestas falsas, pero convierte cualquier cambio de placa en una falla silenciosa: R1 enviaba tramas perfectas a una MAC que ya no estaba en la red.\nAUDIT funcionaba porque habla con ARCHIVO directamente, con su propia tabla. Que falle solo el tráfico que pasa por el router señala al router.',
    errors: [['Reiniciar el servidor', 'El servidor nunca recibió las tramas. El error estaba en quien enviaba.'], ['Reemplazar la entrada por otra fija', 'Funciona, y deja la misma trampa para la próxima vez. Si no hay una razón concreta, es mejor que ARP aprenda.']],
    read: ['arp-mas-alla-de-la-pregunta', 'destino-en-otra-red', 'casos-leer-tablas-arp'],
  },
];
