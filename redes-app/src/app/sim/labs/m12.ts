import type { Practice } from './kit';

export const LABS: Practice[] = [
  {
    id: '12-basico', mod: 12, level: 'básico', title: 'La puerta que falta', min: 15,
    goal: 'Configurar la puerta de enlace de cada equipo para que llegue a otras redes.', skills: ['puerta de enlace', 'red local y remota', 'ping'],
    story: 'R1 une la red de Aulas, 192.168.1.0/24, con la de Servidores, 192.168.2.0/24. En las aulas, las computadoras se ven entre ellas, pero solo PC3 abre la página de NOTAS, en 192.168.2.10.\nR1 usa la dirección .1 en cada red.',
    topo: { dev: 'S1 switch 280 220;PC1 pc 100 100;PC2 pc 100 220;PC3 pc 100 340;R1 router 450 220;NOTAS server 620 220', wire: 'PC1 S1:f0/1;PC2 S1:f0/2;PC3 S1:f0/3;S1:g0/1 R1:g0/0;R1:g0/1 NOTAS', cfg: { PC1: 'ip 192.168.1.11/24', PC2: 'ip 192.168.1.12/24\ngw 192.168.2.1', PC3: 'ip 192.168.1.13/24\ngw 192.168.1.1', NOTAS: 'ip 192.168.2.10/24\ngw 192.168.2.1\nweb Notas del curso', R1: 'int g0/0\nip address 192.168.1.1 255.255.255.0\nno shutdown\nint g0/1\nip address 192.168.2.1 255.255.255.0\nno shutdown' } },
    tasks: [
      { text: 'Compara PC1 con PC3 usando ipconfig en las dos.', check: c => c.did('PC1', /^ipconfig/) && c.did('PC3', /^ipconfig/), hints: ['Cuando un equipo funciona y otro no, comparar sus datos es el camino más corto.'] },
      { text: 'Corrige PC1 para que llegue a NOTAS.', check: c => c.ping('PC1', 'NOTAS'), hints: ['A PC1 le falta uno de los cuatro datos.', 'La puerta de enlace es la dirección de R1 en la red de las aulas: 192.168.1.1.'] },
      { text: 'Corrige PC2 para que llegue a NOTAS.', check: c => c.ping('PC2', 'NOTAS'), hints: ['PC2 sí tiene puerta de enlace. ¿Puede alcanzarla sin salir de su red?', 'Usa 192.168.2.1, que está del otro lado del router. Debe ser la de su propio lado.'] },
      { text: 'Abre la página de NOTAS desde las tres computadoras.', check: c => ['PC1', 'PC2', 'PC3'].every(n => c.webOk(n, 'http://192.168.2.10', 'Notas')), hints: ['http://192.168.2.10'] },
    ],
    result: 'Las tres computadoras muestran «Notas del curso».',
    sol: [{ on: 'PC1', cmd: 'ipconfig' }, { on: 'PC3', cmd: 'ipconfig' }, { on: 'PC1', run: 'gw 192.168.1.1' }, { on: 'PC2', run: 'gw 192.168.1.1' }],
    why: 'Para hablar con un vecino no hace falta puerta de enlace. Por eso los equipos del aula se veían entre ellos y la falla pasaba inadvertida.\nCuando el destino está en otra red, el equipo entrega la trama al router. Solo puede hacerlo si el router está en su misma red: la puerta de enlace siempre es un vecino.',
    errors: [['Usar como puerta de enlace la dirección del servidor', 'El servidor no reenvía paquetes. Ese trabajo es del router.'], ['Poner la dirección del otro lado del router', 'Es un error frecuente porque es el mismo equipo. Pero esa dirección pertenece a la red remota.']],
    read: ['puerta-de-enlace-predeterminada', 'routers-como-puertas-de-enlace', 'limite-entre-redes'],
  },
  {
    id: '12-intermedio', mod: 12, level: 'intermedio', title: 'Toda la oficina con una dirección pública', min: 30,
    goal: 'Configurar NAT con sobrecarga en un router y leer su tabla de traducciones.', skills: ['NAT', 'PAT', 'lista de acceso estándar'],
    story: 'Una oficina usa la red privada 192.168.0.0/24. El proveedor le entregó una sola dirección pública, 203.0.113.2, que ya está en Gi0/1 de R1.\nLos paquetes salen, pero las respuestas no vuelven: en Internet nadie sabe dónde está 192.168.0.0. WEB está en 198.51.100.10.',
    topo: { dev: 'PC1 pc 90 110;PC2 pc 90 330;S1 switch 240 220;R1 router 390 220;ISP router 550 220;WEB server 710 220', wire: 'PC1 S1:f0/1;PC2 S1:f0/2;S1:g0/1 R1:g0/0;R1:g0/1 ISP:g0/0;ISP:g0/1 WEB', cfg: { PC1: 'ip 192.168.0.11/24\ngw 192.168.0.1', PC2: 'ip 192.168.0.12/24\ngw 192.168.0.1', WEB: 'ip 198.51.100.10/24\ngw 198.51.100.1\nweb Pagina publica', R1: 'int g0/0\nip address 192.168.0.1 255.255.255.0\nno shutdown\nint g0/1\nip address 203.0.113.2 255.255.255.252\nno shutdown\nip route 0.0.0.0 0.0.0.0 203.0.113.1', ISP: 'int g0/0\nip address 203.0.113.1 255.255.255.252\nno shutdown\nint g0/1\nip address 198.51.100.1 255.255.255.0\nno shutdown' } },
    tasks: [
      { text: 'Marca en R1 qué interfaz mira hacia adentro y cuál hacia afuera.', check: c => (c.iface('R1', 'g0/0')!.nat === 'inside' || c.fail('Gi0/0 no está marcada como interior.')) && (c.iface('R1', 'g0/1')!.nat === 'outside' || c.fail('Gi0/1 no está marcada como exterior.')), hints: ['NAT traduce al cruzar de un lado al otro. El router necesita saber cuál es cuál.', 'En cada interfaz: ip nat inside o ip nat outside.'] },
      { text: 'Traduce toda la red 192.168.0.0/24 a la dirección de Gi0/1, con sobrecarga.', check: c => c.webOk('PC1', 'http://198.51.100.10', 'publica') && c.webOk('PC2', 'http://198.51.100.10', 'publica'), hints: ['Primero hace falta una lista que diga a quién se traduce: access-list 1 permit 192.168.0.0 0.0.0.255.', 'Después, la regla: ip nat inside source list 1 interface g0/1 overload.', 'Sin overload, solo un equipo a la vez podría usar la dirección.'] },
      { text: 'Abre la página desde las dos PC y mira las traducciones en R1.', check: c => c.did('R1', /^show ip nat translations/) && c.did('PC1', /^curl/) && c.did('PC2', /^curl/), hints: ['Abre http://198.51.100.10 en cada PC y enseguida mira la tabla: las entradas vencen.', 'En R1: show ip nat translations.'] },
    ],
    result: 'Las dos PC abren la página. En la tabla de R1, las dos comparten 203.0.113.2, con puertos distintos.',
    sol: [{ on: 'R1', run: 'access-list 1 permit 192.168.0.0 0.0.0.255\nip nat inside source list 1 interface g0/1 overload\ninterface g0/0\nip nat inside\ninterface g0/1\nip nat outside' }, { on: 'PC1', cmd: 'curl http://198.51.100.10' }, { on: 'PC2', cmd: 'curl http://198.51.100.10' }, { on: 'R1', cmd: 'show ip nat translations' }],
    why: 'Al salir, R1 reemplaza la dirección privada por la suya y anota el cambio. Cuando llega la respuesta, busca la anotación y la deshace.\nCon la sobrecarga también usa el puerto para distinguir a los equipos. Así miles de conversaciones caben en una sola dirección pública.',
    errors: [['Marcar las interfaces al revés', 'El router intentaría traducir lo que viene de Internet. La tabla queda vacía.'], ['Olvidar la ruta predeterminada', 'NAT cambia direcciones, no elige caminos. Aquí ya estaba, pero en una instalación nueva es lo primero que falta.']],
    read: ['traduccion-de-direcciones-nat', 'nat-a-fondo', 'casos-puertas-y-traducciones'],
  },
  {
    id: '12-avanzado', mod: 12, level: 'avanzado', title: 'Una dirección para el servidor, otra para el resto', min: 40,
    goal: 'Combinar NAT estático y con sobrecarga, y limitar lo que entra desde Internet.', skills: ['NAT estático', 'lista extendida', 'borde de red'],
    story: 'Un estudio jurídico tiene un bloque público, 203.0.113.0/29. El proveedor usa la .1 y R1, la .2. El servidor TURNOS, 192.168.50.10, debe verse desde Internet como 203.0.113.5. Los demás equipos salen con la dirección de R1.\nDesde afuera solo se puede abrir la web de TURNOS. Nada más de la red interna debe ser accesible, ni siquiera el FTP del mismo servidor.\nCLIENTE está en Internet, en 198.51.100.20, y tiene una página propia para hacer pruebas.',
    topo: { dev: 'PC1 pc 90 110;TURNOS server 90 330;S1 switch 240 220;R1 router 390 220;ISP router 550 220;CLIENTE server 710 220', wire: 'PC1 S1:f0/1;TURNOS S1:f0/2;S1:g0/1 R1:g0/0;R1:g0/1 ISP:g0/0;ISP:g0/1 CLIENTE', cfg: { PC1: 'ip 192.168.50.21/24\ngw 192.168.50.1', TURNOS: 'ip 192.168.50.10/24\ngw 192.168.50.1\nweb Turnos del estudio\nftp admin secreto', CLIENTE: 'ip 198.51.100.20/24\ngw 198.51.100.1\nweb Sitio externo', R1: 'int g0/0\nip address 192.168.50.1 255.255.255.0\nip nat inside\nno shutdown\nint g0/1\nip address 203.0.113.2 255.255.255.248\nip nat outside\nno shutdown\nip route 0.0.0.0 0.0.0.0 203.0.113.1', ISP: 'int g0/0\nip address 203.0.113.1 255.255.255.248\nno shutdown\nint g0/1\nip address 198.51.100.1 255.255.255.0\nno shutdown' } },
    tasks: [
      { text: 'Publica TURNOS como 203.0.113.5.', check: c => c.webOk('CLIENTE', 'http://203.0.113.5', 'Turnos'), hints: ['Hace falta una traducción fija, que exista aunque nadie de adentro haya empezado a hablar.', 'ip nat inside source static, con la dirección interna y después la pública.'] },
      { text: 'Haz que PC1 salga a Internet con la dirección de R1.', check: c => c.webOk('PC1', 'http://198.51.100.20', 'externo') && c.webOk('PC1', 'http://192.168.50.10', 'Turnos'), hints: ['Es NAT con sobrecarga: una lista estándar y la regla con interface g0/1 overload.'] },
      { text: 'Permite que desde Internet solo entre la web de TURNOS y las respuestas a lo que pide la oficina.', check: c => c.webOk('CLIENTE', 'http://203.0.113.5', 'Turnos') && (c.tcp('CLIENTE', '203.0.113.5', 21) ? c.fail('CLIENTE puede abrir el FTP de TURNOS.') : true) && c.noPing('CLIENTE', '203.0.113.5') && c.webOk('PC1', 'http://198.51.100.20', 'externo'), hints: ['Una lista extendida en la entrada de Gi0/1. En ese punto el paquete todavía lleva la dirección pública.', 'Dos permisos alcanzan: tcp hacia host 203.0.113.5 con eq www, y tcp de cualquiera a cualquiera con established.', 'La negación final ya está implícita. Aplica la lista con ip access-group y su número, in.'] },
    ],
    result: 'CLIENTE abre la página de turnos y nada más. PC1 navega con normalidad.',
    sol: [{ on: 'R1', run: 'ip nat inside source static 192.168.50.10 203.0.113.5\naccess-list 1 permit 192.168.50.0 0.0.0.255\nip nat inside source list 1 interface g0/1 overload\naccess-list 120 permit tcp any host 203.0.113.5 eq www\naccess-list 120 permit tcp any any established\ninterface g0/1\nip access-group 120 in' }],
    why: 'El NAT estático es una correspondencia permanente entre dos direcciones, y por eso admite conexiones que empiezan afuera. También expone todos los puertos del servidor. NAT traduce, pero no protege: de eso se ocupa la lista.\nLa palabra established deja pasar los segmentos TCP que ya son parte de una conversación, los que llevan ACK. Así vuelven las respuestas sin abrir la puerta a conexiones nuevas.',
    errors: [['Escribir la dirección privada en la lista de entrada', 'Al entrar, la lista se revisa antes de traducir. En ese momento el destino es 203.0.113.5.'], ['Olvidar established', 'El pedido de PC1 sale, pero la respuesta se descarta al volver.']],
    read: ['nat-a-fondo', 'la-aduana-de-la-red', 'casos-puertas-y-traducciones'],
  },
];
