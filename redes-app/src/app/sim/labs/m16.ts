import type { Practice } from './kit';

export const LABS: Practice[] = [
  {
    id: '16-basico', mod: 16, level: 'básico', title: 'La libreta de nombres', min: 20,
    goal: 'Crear y corregir registros DNS para que los nombres lleven al equipo correcto.', skills: ['registro A', 'CNAME', 'nslookup'],
    story: 'Una biblioteca usa el dominio biblio.test. NS, en 192.168.16.2, es su servidor DNS. WEB, en 192.168.16.10, tiene el catálogo.\nEl nombre catalogo.biblio.test existe, pero lleva a una dirección que nadie usa. Además, los usuarios suelen escribir www.biblio.test, que no existe.',
    topo: { dev: 'S1 switch 380 220;PC1 pc 180 120;PC2 pc 180 320;NS server 580 120;WEB server 580 320', wire: 'PC1 S1:f0/1;PC2 S1:f0/2;NS S1:f0/3;WEB S1:f0/4', cfg: { PC1: 'ip 192.168.16.21/24\ndns 192.168.16.2', PC2: 'ip 192.168.16.22/24', NS: 'ip 192.168.16.2/24\ndnsd on\nrec catalogo.biblio.test A 192.168.16.100', WEB: 'ip 192.168.16.10/24\nweb Catalogo de la biblioteca' } },
    tasks: [
      { text: 'Desde PC1, pregunta con nslookup por catalogo.biblio.test y compara la respuesta con la dirección de WEB.', check: c => c.did('PC1', /^nslookup catalogo\.biblio\.test/, false), hints: ['nslookup catalogo.biblio.test. Pregunta al DNS sin abrir ninguna página.'] },
      { text: 'Corrige el registro para que el nombre lleve a WEB.', check: c => c.webOk('PC1', 'http://catalogo.biblio.test', 'Catalogo'), hints: ['En las propiedades de NS, sección «Servicio DNS», quita el registro equivocado y agrega el correcto.', 'Es un registro de tipo A, con valor 192.168.16.10.'] },
      { text: 'Crea www.biblio.test como alias de catalogo.biblio.test.', check: c => (c.dev('NS').g.dnsd!.recs.some(r => r.n === 'www.biblio.test' && r.t === 'CNAME') || c.fail('www.biblio.test no es un registro CNAME.')) && c.webOk('PC1', 'http://www.biblio.test', 'Catalogo'), hints: ['Un alias es un registro CNAME. Su valor es otro nombre, no una dirección.'] },
      { text: 'Haz que PC2 también pueda abrir www.biblio.test.', check: c => c.webOk('PC2', 'http://www.biblio.test', 'Catalogo'), hints: ['El servidor ya sabe la respuesta. ¿PC2 sabe a quién preguntarle?', 'Le falta el servidor DNS: 192.168.16.2.'] },
    ],
    result: 'Las dos PC abren el catálogo con los dos nombres.',
    sol: [{ on: 'PC1', cmd: 'nslookup catalogo.biblio.test' }, { on: 'NS', run: 'norec catalogo.biblio.test\nrec catalogo.biblio.test A 192.168.16.10\nrec www.biblio.test CNAME catalogo.biblio.test' }, { on: 'PC2', run: 'dns 192.168.16.2' }],
    why: 'Antes de abrir una página por su nombre, el equipo pregunta la dirección al DNS. Si el registro está mal, el equipo obedece y va al lugar equivocado.\nEl alias evita repetir la dirección. Si mañana WEB se muda, basta con cambiar un solo registro.',
    errors: [['Poner una dirección en un CNAME', 'Un CNAME apunta siempre a otro nombre. Para direcciones están A y AAAA.'], ['Cambiar el registro y ver todavía la respuesta vieja', 'Los equipos guardan las respuestas un tiempo. Es normal que tarde.']],
    read: ['sistema-de-nombres-de-dominio', 'http-y-html', 'casos-servicios-que-fallan'],
  },
  {
    id: '16-intermedio', mod: 16, level: 'intermedio', title: 'Un servidor para todo el restaurante', min: 35,
    goal: 'Poner en marcha varios servicios en un mismo servidor y usarlos desde los clientes.', skills: ['DNS', 'servidor web', 'FTP', 'DHCP'],
    story: 'Un restaurante compró un servidor, LOCAL, 192.168.60.5. Debe hacer tres cosas:\nPublicar la carta en http://carta.resto.test, con el texto «Carta del dia».\nRecibir archivos por FTP, con el usuario cocina y la contraseña receta.\nResolver los nombres de resto.test.\nLas computadoras reciben su configuración por DHCP de R1, que todavía no les dice qué DNS usar.',
    topo: { dev: 'R1 router 580 220;S1 switch 380 220;LOCAL server 380 70;CAJA pc 160 120;COCINA pc 160 320', wire: 'R1:g0/0 S1:g0/1;LOCAL S1:f0/10;CAJA S1:f0/1;COCINA S1:f0/2', cfg: { LOCAL: 'ip 192.168.60.5/24\ngw 192.168.60.1', CAJA: 'ip dhcp', COCINA: 'ip dhcp', R1: 'ip dhcp excluded-address 192.168.60.1 192.168.60.20\nip dhcp pool RESTO\nnetwork 192.168.60.0 255.255.255.0\ndefault-router 192.168.60.1\nint g0/0\nip address 192.168.60.1 255.255.255.0\nno shutdown' } },
    tasks: [
      { text: 'Activa la web de LOCAL con el texto pedido.', check: c => c.webOk('CAJA', 'http://192.168.60.5', 'Carta del dia'), hints: ['Propiedades de LOCAL, sección «Servicio web».', 'Prueba primero por dirección. Así separas la web del DNS.'] },
      { text: 'Haz que CAJA y COCINA abran http://carta.resto.test.', check: c => c.webOk('CAJA', 'http://carta.resto.test', 'Carta') && c.webOk('COCINA', 'http://carta.resto.test', 'Carta'), hints: ['Hacen falta dos cosas: el registro en LOCAL y que las PC sepan a quién preguntar.', 'El segundo dato lo entrega el DHCP. En R1, dentro del grupo RESTO: dns-server 192.168.60.5.', 'Las PC conservan los datos anteriores hasta que renuevan: ipconfig /renew.'] },
      { text: 'Activa FTP y sube desde COCINA un archivo llamado menu.txt.', check: c => { const f = c.dev('LOCAL').g.ftp; return !f?.on ? c.fail('FTP está apagado en LOCAL.') : f.user !== 'cocina' || f.pass !== 'receta' ? c.fail('El usuario o la contraseña de FTP no son los pedidos.') : 'menu.txt' in f.files || c.fail('LOCAL no tiene el archivo menu.txt.'); }, hints: ['En COCINA: ftp 192.168.60.5. El programa pide usuario y contraseña.', 'Una vez adentro: put menu.txt, y ls para ver la lista. Para salir, quit.'] },
    ],
    result: 'Las dos PC abren la carta por su nombre y LOCAL guarda menu.txt.',
    sol: [{ on: 'LOCAL', run: 'web Carta del dia\ndnsd on\nrec carta.resto.test A 192.168.60.5\nftp cocina receta' }, { on: 'R1', run: 'ip dhcp pool RESTO\ndns-server 192.168.60.5' }, { on: 'CAJA', cmd: 'ipconfig /renew' }, { on: 'COCINA', cmd: 'ipconfig /renew\nftp 192.168.60.5\ncocina\nreceta\nput menu.txt 4\nls\nquit' }],
    why: 'Cada servicio escucha en su propio puerto: 53, 80 y 21. Comparten la dirección y no se estorban.\nLos servicios dependen unos de otros. La página estaba bien, pero nadie la encontraría sin el nombre, y el nombre no sirve si el DHCP no dice quién lo resuelve. Probar por dirección primero permite saber cuál de los tres falta.',
    errors: [['Escribir el DNS a mano en cada PC', 'Funciona, pero hay que repetirlo en cada equipo nuevo. El DHCP existe para evitarlo.'], ['Usar FTP para datos privados', 'El usuario y la contraseña viajan sin cifrar. Búscalos en el inspector: se leen a simple vista.']],
    read: ['interaccion-cliente-servidor', 'transferencia-ftp', 'sistema-de-nombres-de-dominio'],
  },
  {
    id: '16-avanzado', mod: 16, level: 'avanzado', title: 'De Telnet a SSH', min: 40,
    goal: 'Reemplazar la administración remota sin cifrar por SSH con usuario propio.', skills: ['SSH', 'Telnet', 'usuarios en IOS', 'claves RSA'],
    story: 'Una auditoría encontró que el router R1 se administra por Telnet, con una contraseña compartida: cisco. Cualquiera que capture el tráfico puede leerla.\nEl informe exige: SSH como único acceso remoto, un usuario propio llamado soporte con contraseña Red-2024, y un acceso al modo privilegiado protegido con enable secret.\nR1 es 192.168.0.1. El dominio de la empresa es red.test. Son datos de práctica: no uses contraseñas reales.',
    topo: { dev: 'SOPORTE pc 160 220;S1 switch 370 220;R1 router 580 220', wire: 'SOPORTE S1:f0/1;S1:g0/1 R1:g0/0', cfg: { SOPORTE: 'ip 192.168.0.20/24\ngw 192.168.0.1', R1: 'int g0/0\nip address 192.168.0.1 255.255.255.0\nno shutdown\nline vty 0 15\npassword cisco\nlogin\ntransport input telnet' } },
    tasks: [
      { text: 'Entra a R1 por Telnet desde SOPORTE, y busca la contraseña en los paquetes.', check: c => c.did('SOPORTE', /^telnet 192\.168\.0\.1/), hints: ['En «Paso a paso», escribe telnet 192.168.0.1 y responde la contraseña. Mira los datos de cada segmento en el inspector.', 'Para salir de la sesión, exit.'] },
      { text: 'Prepara R1 para SSH: dominio, claves RSA de al menos 1024 bits y el usuario soporte.', check: c => { const g = c.dev('R1').g; return g.domain !== 'red.test' ? c.fail('Falta el dominio red.test.') : !g.rsa ? c.fail('Faltan las claves RSA.') : g.rsa < 1024 ? c.fail(`Las claves son de ${g.rsa} bits.`) : c.tcp('SOPORTE', '192.168.0.1', 22) || c.fail('R1 no acepta SSH: revisa las líneas vty.'); }, hints: ['Las claves se generan a partir del nombre del equipo y del dominio, así que el dominio va primero.', 'ip domain-name red.test, después crypto key generate rsa. Cuando pregunte, responde 1024 o 2048.', 'username soporte secret Red-2024. En line vty 0 15: login local y transport input ssh.'] },
      { text: 'Deja SSH como único acceso remoto, y protege el modo privilegiado con enable secret.', check: c => (!c.tcp('SOPORTE', '192.168.0.1', 23) || c.fail('R1 todavía acepta Telnet.')) && (c.tcp('SOPORTE', '192.168.0.1', 22) || c.fail('R1 no acepta SSH.')) && (!!c.dev('R1').g.secret || c.fail('Falta enable secret.')), hints: ['transport input elige qué protocolos aceptan las líneas remotas.', 'enable secret, seguido de una contraseña, en configuración global.'] },
      { text: 'Entra por SSH desde SOPORTE con el usuario nuevo.', check: c => c.did('SOPORTE', /^ssh 192\.168\.0\.1/) && (c.dev('R1').g.users?.['soporte'] !== undefined || c.fail('No existe el usuario soporte.')), hints: ['ssh -l soporte 192.168.0.1', 'Si la contraseña es correcta, verás R1>. En el inspector, los datos ahora aparecen cifrados.'] },
    ],
    result: 'R1 rechaza Telnet y acepta a soporte por SSH.',
    sol: [{ on: 'SOPORTE', cmd: 'telnet 192.168.0.1\ncisco\nexit' }, { on: 'R1', run: 'ip domain-name red.test\ncrypto key generate rsa general-keys modulus 2048\nusername soporte secret Red-2024\nenable secret Priv-2024\nline vty 0 15\nlogin local\ntransport input ssh' }, { on: 'SOPORTE', cmd: 'ssh -l soporte 192.168.0.1\nRed-2024\nexit' }],
    why: 'Telnet envía cada tecla tal cual. SSH acuerda una clave al comenzar y cifra todo lo demás, incluida la contraseña.\nUn usuario por persona permite saber quién entró y quitar el acceso de uno sin cambiar el de todos. enable secret guarda la contraseña de forma que no se pueda leer en la configuración.',
    errors: [['Generar las claves antes del dominio', 'IOS responde que primero hace falta el dominio.'], ['Cambiar el acceso remoto sin otra vía de entrada', 'Si algo sale mal, quedas afuera. En un equipo real conviene tener la consola a mano.']],
    read: ['telnet-y-ssh', 'casos-servicios-que-fallan', 'dns-http-y-correo-a-fondo'],
  },
];
