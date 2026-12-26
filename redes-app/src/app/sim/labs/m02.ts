import type { Practice } from './kit';

export const LABS: Practice[] = [
  {
    id: '2-basico', mod: 2, level: 'básico', title: 'Un servidor para la oficina', min: 15,
    goal: 'Agregar un servidor a una red y publicar una página que los demás puedan abrir.', skills: ['cliente y servidor', 'servicio web', 'agregar equipos'],
    story: 'Una oficina pequeña quiere un tablero de anuncios interno. Hay dos computadoras y un switch con puertos libres. Falta quien responda.\nEl servidor debe llamarse SRV y usar la dirección 192.168.5.10, con máscara 255.255.255.0.',
    topo: { dev: 'S1 switch 360 220;PC1 pc 160 100;PC2 pc 160 340', wire: 'PC1 S1:f0/1;PC2 S1:f0/2', cfg: { PC1: 'ip 192.168.5.21/24', PC2: 'ip 192.168.5.22/24' } },
    tasks: [
      { text: 'Agrega un servidor llamado SRV y conéctalo a S1.', check: c => (c.has('SRV') && c.dev('SRV').kind !== 'server' ? c.fail('SRV no es un servidor.') : c.linked('SRV', 'S1')), hints: ['Arrastra un Servidor desde el panel de la izquierda.', 'El nombre se cambia en Propiedades. Después usa un cable de cobre directo.'] },
      { text: 'Dale la dirección 192.168.5.10 con máscara 255.255.255.0.', check: c => c.is('SRV', '192.168.5.10/24'), hints: ['Está en la sección IPv4 de sus propiedades.'] },
      { text: 'Activa el servicio web con una página que diga algo.', check: c => (c.dev('SRV').g.http?.on && !!c.dev('SRV').g.http?.page.trim()) || c.fail('El servicio web está apagado o su página está vacía.'), hints: ['Más abajo, en Propiedades, está «Servicio web».', 'Marca «Activo en el puerto 80» y escribe el texto de la página.'] },
      { text: 'Abre la página desde PC1 y desde PC2.', check: c => c.webOk('PC1', 'http://192.168.5.10') && c.webOk('PC2', 'http://192.168.5.10') && c.did('PC1', /^curl/) && c.did('PC2', /^curl/), hints: ['Cada PC tiene un navegador en sus propiedades. También sirve la orden curl.', 'La dirección es http://192.168.5.10'] },
    ],
    result: 'Las dos computadoras muestran el texto que escribiste en el servidor.',
    sol: [{ add: 'SRV server 580 220' }, { wire: 'SRV:FastEthernet0 S1:f0/3 straight' }, { on: 'SRV', run: 'ip 192.168.5.10/24\nweb Bienvenidos al tablero' }, { on: 'PC1', cmd: 'curl http://192.168.5.10' }, { on: 'PC2', cmd: 'curl http://192.168.5.10' }],
    why: 'Un servidor no es un tipo de máquina especial: es un equipo con un programa que espera solicitudes. Al activar el servicio web, SRV empieza a escuchar en el puerto 80.\nLas computadoras son clientes porque inician la conversación. El switch solo lleva las tramas, sin saber que hay una página adentro.',
    errors: [['«Conexión rechazada»', 'El servidor está en la red, pero nadie escucha en ese puerto. Falta activar el servicio.'], ['«Tiempo de espera agotado»', 'La solicitud no llega. Revisa el cable y la dirección.']],
    read: ['clientes-y-servidores', 'componentes-de-la-red'],
  },
  {
    id: '2-intermedio', mod: 2, level: 'intermedio', title: 'Del cable coaxial a Internet', min: 20,
    goal: 'Conectar una casa a un proveedor de cable y entender qué hace cada caja del camino.', skills: ['módem', 'conexión al proveedor', 'router doméstico'],
    story: 'Un técnico dejó las cajas sobre la mesa y se fue. En la calle está la central del proveedor. En la casa hay un módem de cable, un router doméstico y una computadora.\nEl módem convierte entre coaxial y Ethernet. El router reparte la conexión. El sitio www.noticias.test está en Internet.',
    topo: { dev: 'PC1 pc 90 230;CASA home 250 230;MODEM modem 400 230;CENTRAL isp 540 230;BORDE router 680 230;WEB server 680 70', wire: 'CENTRAL:GigabitEthernet0 BORDE:g0/0;BORDE:g0/1 WEB', cfg: {
      PC1: 'ip none', BORDE: 'int g0/0\nip address 198.51.100.1 255.255.255.0\nno shutdown\nint g0/1\nip address 203.0.113.1 255.255.255.0\nno shutdown\nip dhcp excluded-address 198.51.100.1 198.51.100.10\nip dhcp pool CLIENTES\nnetwork 198.51.100.0 255.255.255.0\ndefault-router 198.51.100.1\ndns-server 203.0.113.10', WEB: 'ip 203.0.113.10/24\ngw 203.0.113.1\ndnsd on\nrec www.noticias.test A 203.0.113.10\nweb Noticias del dia' } },
    tasks: [
      { text: 'Une MODEM con CENTRAL usando el cable que corresponde.', check: c => c.linked('MODEM', 'CENTRAL'), hints: ['La central tiene puertos llamados Coaxial.', 'Elige el cable coaxial y une Coaxial0 del módem con un puerto coaxial de la central.'] },
      { text: 'Une el módem con el puerto Internet de CASA.', check: c => { const l = c.link('CASA', 'MODEM'); if (!l) return false; const e = [l.a, l.b].find(x => x.d === c.dev('CASA').id)!; return e.i === 'Internet' ? c.linked('CASA', 'MODEM') : c.fail(`El cable está en ${e.i}, que es un puerto de la red local.`); }, hints: ['El router doméstico tiene un puerto distinto de los demás.', 'Con el cable de cobre directo puedes elegir el puerto: Ethernet0 en el módem e Internet en CASA.'] },
      { text: 'Conecta PC1 a CASA y haz que obtenga su dirección sola.', check: c => c.linked('PC1', 'CASA') && (!!c.ip('PC1')?.startsWith('192.168.0.') || c.fail(`PC1 no recibió una dirección del router${c.ip('PC1') ? `: tiene ${c.ip('PC1')}` : ''}.`)), hints: ['Usa uno de los puertos Ethernet 1 a 4 de CASA.', 'En PC1, marca «Obtener dirección con DHCP».'] },
      { text: 'Abre http://www.noticias.test desde PC1.', check: c => c.webOk('PC1', 'http://www.noticias.test', 'Noticias'), hints: ['Si no abre, comprueba en las propiedades de CASA que la sección Internet tenga una dirección.', 'Espera unos segundos o usa +30 s: el router pide su dirección al proveedor.'] },
    ],
    result: 'PC1 muestra la portada de www.noticias.test.',
    sol: [{ wire: 'MODEM:Coaxial0 CENTRAL:Coaxial0 coax' }, { wire: 'CASA:Internet MODEM:Ethernet0 straight' }, { wire: 'PC1 CASA:Ethernet1 straight' }, { on: 'PC1', run: 'ip dhcp' }],
    why: 'Cada caja resuelve un problema distinto. El módem cambia el tipo de señal, pero no mira direcciones IP. El router recibe una dirección pública del proveedor y reparte direcciones privadas en la casa.\nPor eso hay dos entregas de direcciones por DHCP: una del proveedor a CASA y otra de CASA a PC1.',
    errors: [['Conectar el módem a un puerto Ethernet del router', 'Ese puerto pertenece a la red local. La casa queda unida al proveedor sin router en el medio y nada funciona como se espera.'], ['PC1 con una dirección 169.254', 'Pidió una dirección y nadie contestó. Revisa el cable entre PC1 y CASA.']],
    read: ['conectividad-al-isp', 'componentes-de-la-red'],
  },
  {
    id: '2-avanzado', mod: 2, level: 'avanzado', title: 'Dos proveedores, ninguna interrupción', min: 30,
    goal: 'Dar a una empresa una salida principal y otra de respaldo que entre sola cuando la primera falla.', skills: ['redundancia', 'ruta predeterminada', 'distancia administrativa'],
    story: 'Una clínica no puede quedarse sin conexión. Contrató dos proveedores: PROV1, rápido, y PROV2, más caro por cada dato. El tráfico debe salir por PROV1 y solo usar PROV2 si PROV1 se cae.\nLas interfaces ya tienen dirección. A EMPRESA le falta saber hacia dónde enviar lo que no es suyo. Los dos proveedores ya conocen el camino de vuelta.',
    topo: { dev: 'PC1 pc 90 230;EMPRESA router 260 230;PROV1 router 440 110;PROV2 router 440 350;NUBE router 620 230;SRV server 770 230', wire: 'PC1 EMPRESA:g0/0;EMPRESA:g0/1 PROV1:g0/0;EMPRESA:g0/2 PROV2:g0/0;PROV1:g0/1 NUBE:g0/1;PROV2:g0/1 NUBE:g0/2;NUBE:g0/0 SRV', cfg: {
      PC1: 'ip 172.16.1.10/24\ngw 172.16.1.1', SRV: 'ip 203.0.113.80/24\ngw 203.0.113.1\nweb Historias clinicas',
      EMPRESA: 'int g0/0\nip address 172.16.1.1 255.255.255.0\nno shutdown\nint g0/1\ndescription Hacia PROV1\nip address 198.51.100.2 255.255.255.252\nno shutdown\nint g0/2\ndescription Hacia PROV2\nip address 192.0.2.2 255.255.255.252\nno shutdown',
      PROV1: 'int g0/0\nip address 198.51.100.1 255.255.255.252\nno shutdown\nint g0/1\nip address 10.255.1.1 255.255.255.252\nno shutdown\nip route 172.16.1.0 255.255.255.0 198.51.100.2\nip route 203.0.113.0 255.255.255.0 10.255.1.2',
      PROV2: 'int g0/0\nip address 192.0.2.1 255.255.255.252\nno shutdown\nint g0/1\nip address 10.255.2.1 255.255.255.252\nno shutdown\nip route 172.16.1.0 255.255.255.0 192.0.2.2\nip route 203.0.113.0 255.255.255.0 10.255.2.2',
      NUBE: 'int g0/0\nip address 203.0.113.1 255.255.255.0\nno shutdown\nint g0/1\nip address 10.255.1.2 255.255.255.252\nno shutdown\nint g0/2\nip address 10.255.2.2 255.255.255.252\nno shutdown\nrouter ospf 1\nnetwork 10.255.0.0 0.0.255.255 area 0\nip route 172.16.1.0 255.255.255.0 10.255.1.1\nip route 172.16.1.0 255.255.255.0 10.255.2.1 5' } },
    tasks: [
      { text: 'Configura en EMPRESA una ruta predeterminada hacia PROV1 (198.51.100.1).', check: c => c.ping('PC1', 'SRV') && (c.path('PC1', 'SRV').includes('198.51.100.1') || c.fail('PC1 llega al servidor, pero no sale por PROV1.')), hints: ['La ruta predeterminada es la que coincide con cualquier destino: red 0.0.0.0 y máscara 0.0.0.0.', 'En modo de configuración: ip route 0.0.0.0 0.0.0.0 198.51.100.1'] },
      { text: 'Agrega la salida de respaldo por PROV2 (192.0.2.1), con distancia administrativa 200.', check: c => c.dev('EMPRESA').g.statics?.some(r => r.net === '0.0.0.0' && r.via === '192.0.2.1' && r.ad === 200) || c.fail('Falta la ruta de respaldo con distancia 200.'), hints: ['Si las dos rutas tienen la misma distancia, el router las considera igual de buenas.', 'La distancia se escribe al final de la orden ip route.'] },
      { text: 'Comprueba el respaldo: si se apaga PROV1, PC1 debe seguir llegando al servidor.', check: c => { const o = c.off('PROV1'); return c.also(o, o.ping('PC1', 'SRV'), 'Al apagar PROV1'); }, hints: ['Pruébalo tú: apaga PROV1 desde sus propiedades, haz ping y vuelve a encenderlo.', 'Con show ip route verás que la ruta de respaldo aparece solo cuando falta la principal.'] },
    ],
    result: 'PC1 llega al servidor por PROV1 y, si ese proveedor cae, sigue llegando por PROV2 sin tocar nada.',
    sol: [{ on: 'EMPRESA', run: 'ip route 0.0.0.0 0.0.0.0 198.51.100.1\nip route 0.0.0.0 0.0.0.0 192.0.2.1 200' }],
    why: 'La distancia administrativa mide cuánto confía el router en una ruta: gana la menor. Una ruta estática vale 1 si no se indica otra cosa, así que la de 200 queda guardada, sin usarse.\nCuando la interfaz hacia PROV1 cae, su ruta sale de la tabla y la otra ocupa su lugar. Por eso se la llama ruta flotante.',
    errors: [['Olvidar la distancia en la segunda ruta', 'Quedan dos rutas iguales y el respaldo se usa siempre, con su costo.'], ['Creer que detecta cualquier falla', 'Solo reacciona cuando cae la interfaz de EMPRESA. Si PROV1 falla más lejos, el enlace sigue activo y la ruta no cambia.']],
    read: ['conectividad-al-isp', 'como-se-sostiene-internet', 'como-piensa-un-router'],
  },
];
