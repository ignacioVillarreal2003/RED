import type { Practice } from './kit';

export const LABS: Practice[] = [
  {
    id: '4-basico', mod: 4, level: 'básico', title: 'Un router recién sacado de la caja', min: 15,
    goal: 'Configurar el Wi-Fi de un router doméstico y conectar los equipos de la casa.', skills: ['router doméstico', 'seguridad Wi-Fi', 'DHCP'],
    story: 'La familia Rey compró un router. Funciona, pero la red Wi-Fi tiene el nombre de fábrica y no pide clave: cualquier vecino puede entrar.\nQuieren que la red se llame CasaRey y que use una clave de 12 caracteres o más, sin espacios.',
    topo: { dev: 'CASA home 380 220;TEL phone 200 120;NB laptop 560 120;PC1 pc 200 340', wire: 'PC1 CASA:Ethernet1', cfg: { PC1: 'ip dhcp', TEL: 'wifi Red-CASA\nip dhcp', NB: 'if Wireless0\nip dhcp' } },
    tasks: [
      { text: 'Cambia el nombre de la red a CasaRey y ponle una clave de al menos 12 caracteres.', check: c => { const w = c.iface('CASA', 'Wireless0')!.wifi!; return w.ssid !== 'CasaRey' ? c.fail(`La red se llama ${w.ssid}.`) : w.pass.length >= 12 || c.fail(w.pass ? `La clave tiene ${w.pass.length} caracteres.` : 'La red no tiene clave.'); }, hints: ['Selecciona CASA y busca la sección Wi-Fi en Propiedades.', 'Escribe el nombre y la clave, y pulsa Aplicar Wi-Fi.'] },
      { text: 'Conecta el teléfono y la notebook a la red nueva.', check: c => ['TEL', 'NB'].every(n => { const i = c.iface(n, 'Wireless0')!; return i.rt?.up || c.fail(`${n}: ${i.rt?.why || 'sin conexión'}`); }), hints: ['Al cambiar el nombre, el teléfono se desconectó. Hay que escribir los datos nuevos en cada equipo.', 'En cada uno: Propiedades, Wi-Fi, nombre CasaRey y la misma clave.'] },
      { text: 'Comprueba que los tres equipos recibieron una dirección del router y se comunican.', check: c => ['TEL', 'NB', 'PC1'].every(n => c.ip(n)?.startsWith('192.168.0.') || c.fail(`${n} no tiene una dirección de la casa.`)) && c.pings('TEL>PC1', 'NB>TEL'), hints: ['Los equipos deben tener marcada la opción «Obtener dirección con DHCP».', 'Prueba con ping de uno a otro. Las direcciones se ven debajo de cada equipo.'] },
    ],
    result: 'Los equipos aparecen unidos al router, con direcciones que empiezan con 192.168.0.',
    sol: [{ on: 'CASA', run: 'wifi CasaRey tres-gatos-negros 6' }, { on: 'TEL', run: 'wifi CasaRey tres-gatos-negros' }, { on: 'NB', run: 'wifi CasaRey tres-gatos-negros' }],
    why: 'El nombre identifica la red y la clave decide quién entra. Al cambiarlos en el router, los equipos que recordaban los datos viejos quedan afuera hasta que se actualizan.\nEl router también reparte direcciones por DHCP, por eso no hace falta escribirlas a mano. Los equipos con cable y los de Wi-Fi están en la misma red local.',
    errors: [['Usar una clave corta', 'Una clave de pocas letras se puede adivinar probando combinaciones. La longitud ayuda más que los símbolos raros.'], ['Ocultar el nombre en vez de poner clave', 'Un nombre oculto se descubre con cualquier analizador. No reemplaza a la clave.']],
    read: ['configurar-router', 'componentes-red-domestica', 'estandares-wifi'],
  },
  {
    id: '4-intermedio', mod: 4, level: 'intermedio', title: 'El cable en el puerto equivocado', min: 20,
    goal: 'Diagnosticar una casa sin Internet separando la red local de la conexión al proveedor.', skills: ['puerto Internet', 'DHCP', 'diagnóstico'],
    story: 'Después de limpiar la mesa, alguien volvió a conectar los cables del router. Las luces están encendidas, pero los equipos no pueden abrir www.recetas.test.\nEl cable del proveedor es el que va hacia CALLE. PC1 está bien conectada.',
    topo: { dev: 'CASA home 320 220;PC1 pc 120 330;TEL phone 150 90;CALLE router 540 220;WEB server 730 220', wire: 'PC1 CASA:Ethernet1;CALLE:g0/0 CASA:Ethernet4;CALLE:g0/1 WEB', cfg: { CASA: 'wifi Hogar mesa-ordenada 6', PC1: 'ip dhcp', TEL: 'wifi Hogar mesa-ordenada\nip dhcp', WEB: 'ip 203.0.113.10/24\ngw 203.0.113.1\ndnsd on\nrec www.recetas.test A 203.0.113.10\nweb Receta del dia',
      CALLE: 'ip dhcp excluded-address 100.64.5.1 100.64.5.9\nip dhcp pool CLIENTES\nnetwork 100.64.5.0 255.255.255.0\ndefault-router 100.64.5.1\ndns-server 203.0.113.10\nint g0/0\nip address 100.64.5.1 255.255.255.0\nno shutdown\nint g0/1\nip address 203.0.113.1 255.255.255.0\nno shutdown' } },
    tasks: [
      { text: 'Mira con ipconfig /all si PC1 tiene dirección y puerta de enlace.', check: c => c.did('PC1', /^ipconfig \/all/), hints: ['Abre la terminal de PC1 y escribe ipconfig /all.', 'Si PC1 recibió una dirección 192.168.0, la red de la casa funciona. El problema está del router hacia afuera.'] },
      { text: 'Pon el cable del proveedor en el puerto que corresponde.', check: c => { const l = c.link('CASA', 'CALLE'); if (!l) return false; const e = [l.a, l.b].find(x => x.d === c.dev('CASA').id)!; return e.i === 'Internet' ? c.linked('CASA', 'CALLE') : c.fail(`El cable del proveedor está en ${e.i}.`); }, hints: ['Selecciona CASA y mira la sección Internet. ¿El proveedor le dio una dirección?', 'El router solo pide esa dirección por uno de sus puertos.', 'Desconecta el cable entre CALLE y CASA y vuelve a ponerlo en el puerto Internet.'] },
      { text: 'Comprueba que PC1 y TEL abren http://www.recetas.test con direcciones de la casa.', check: c => ['PC1', 'TEL'].every(n => c.ip(n)?.startsWith('192.168.0.') || c.fail(`${n} no tiene una dirección de la casa.`)) && c.webOk('PC1', 'http://www.recetas.test', 'Receta') && c.webOk('TEL', 'http://www.recetas.test', 'Receta'), hints: ['El router tarda unos segundos en recibir su dirección. Usa +30 s si no quieres esperar.', 'Si un equipo quedó con una dirección 100.64.5, escribe en su terminal ipconfig /release y después ipconfig /renew.'] },
    ],
    result: 'CASA tiene una dirección en su sección Internet y los equipos abren «Receta del dia».',
    sol: [{ on: 'PC1', cmd: 'ipconfig /all' }, { unwire: 'CASA:Ethernet4' }, { wire: 'CASA:Internet CALLE:g0/0 straight' }],
    why: 'Los puertos numerados del router doméstico son un switch: unen equipos de la misma red. El puerto Internet, en cambio, es la salida del router.\nCon el cable del proveedor en un puerto numerado, la casa y la calle eran una sola red, con dos servicios DHCP. El router seguía atendiendo a la casa, pero no tenía por dónde salir: su lado de Internet estaba vacío.',
    errors: [['Reiniciar los equipos sin mirar las direcciones', 'PC1 tenía dirección, así que su parte estaba bien. Leer ipconfig ahorra tiempo.'], ['Creer que las luces prueban la conexión', 'La luz del puerto solo dice que hay señal en el cable. No dice que esté en el lugar correcto.']],
    read: ['componentes-red-domestica', 'configurar-router', 'practica-packet-tracer'],
  },
  {
    id: '4-avanzado', mod: 4, level: 'avanzado', title: 'Publicar un servidor desde tu casa', min: 25,
    goal: 'Abrir un solo puerto del router hacia un servidor interno, sin exponer nada más.', skills: ['redirección de puertos', 'dirección fija', 'seguridad'],
    story: 'Sofía guarda sus fotos en un servidor que tiene en casa, FOTOS. Quiere que AMIGO, que está en otra ciudad, pueda abrir la página web del servidor.\nEl servidor también tiene FTP. Eso debe seguir siendo privado.',
    topo: { dev: 'CASA home 320 220;FOTOS server 120 330;PC1 pc 120 110;RED router 540 220;AMIGO pc 730 220', wire: 'FOTOS CASA:Ethernet1;PC1 CASA:Ethernet2;CASA:Internet RED:g0/0;RED:g0/1 AMIGO', cfg: { FOTOS: 'ip dhcp\nweb Fotos de Sofia\nftp sofia playa', PC1: 'ip dhcp', AMIGO: 'ip 203.0.113.50/24\ngw 203.0.113.1', RED: 'ip dhcp excluded-address 198.51.100.1 198.51.100.19\nip dhcp pool CLIENTES\nnetwork 198.51.100.0 255.255.255.0\ndefault-router 198.51.100.1\nint g0/0\nip address 198.51.100.1 255.255.255.0\nno shutdown\nint g0/1\nip address 203.0.113.1 255.255.255.0\nno shutdown' } },
    tasks: [
      { text: 'Da a FOTOS una dirección fija de la red de la casa, fuera del rango que reparte el DHCP, con su puerta de enlace.', check: c => { const i = c.dev('FOTOS').ifs[0]; if (i.dhcp || !i.ip) return c.fail('FOTOS todavía usa DHCP o no tiene dirección.'); const p = c.dev('CASA').g.pools![0], a = +(p.from ?? '0.0.0.100').split('.')[3], n = +i.ip.split('.')[3]; return i.ip.startsWith('192.168.0.') && n !== 1 ? n < a || n >= a + (p.max ?? 50) ? c.ping('FOTOS', 'AMIGO') : c.fail(`${i.ip} está dentro del rango del DHCP: el router podría dársela a otro.`) : c.fail(`${i.ip} no sirve en esta casa.`); }, hints: ['En las propiedades de CASA verás desde qué dirección reparte y cuántas.', 'Una dirección como 192.168.0.10 queda fuera del rango.', 'La puerta de enlace es la dirección del router: 192.168.0.1. La máscara es 255.255.255.0.'] },
      { text: 'Abre en CASA el puerto 80 hacia FOTOS.', check: c => { const p = c.ip('CASA', 'Internet'); return p ? c.webOk('AMIGO', `http://${p}`, 'Fotos') : c.fail('CASA no recibió una dirección del proveedor.'); }, hints: ['AMIGO no puede usar una dirección 192.168: es privada. Debe entrar por la dirección pública de CASA.', 'En CASA, sección «Puertos abiertos hacia adentro»: puerto 80 y la dirección fija de FOTOS.', 'Pruébalo desde el navegador de AMIGO con la dirección que aparece en la sección Internet de CASA.'] },
      { text: 'Comprueba que el FTP no se vea desde afuera, y que PC1 siga llegando a los dos servicios.', check: c => { const p = c.ip('CASA', 'Internet')!; return (c.tcp('AMIGO', p, 21) ? c.fail('AMIGO puede abrir el puerto 21.') : true) && c.tcp('AMIGO', p, 80) && c.tcp('PC1', 'FOTOS', 21) && c.webOk('PC1', 'http://' + c.ip('FOTOS')); }, hints: ['Solo debe haber una línea en la lista de puertos abiertos.'] },
    ],
    result: 'AMIGO ve «Fotos de Sofia» al entrar a la dirección pública de la casa, y su intento de usar FTP falla.',
    sol: [{ on: 'FOTOS', run: 'ip 192.168.0.10/24\ngw 192.168.0.1' }, { on: 'CASA', run: 'forward tcp 80 192.168.0.10' }],
    why: 'Con NAT, el router solo deja entrar respuestas a conversaciones que empezaron adentro. Una visita nueva llega y no hay nada anotado para ella. La redirección es esa anotación, hecha a mano: lo que llegue al puerto 80 va a FOTOS.\nLa dirección fija evita que la regla apunte a otro equipo cuando el DHCP reparta de nuevo.',
    errors: [['Abrir todos los puertos hacia el servidor', 'Funciona, y deja a la vista cada servicio, también los que no recordabas tener encendidos.'], ['Darle a AMIGO la dirección 192.168.0.10', 'Esa dirección solo tiene sentido dentro de la casa. Hay millones de redes que la usan.']],
    read: ['una-red-domestica-robusta', 'configurar-router', 'el-router-por-dentro'],
  },
];
