import type { Practice } from './kit';

export const LABS: Practice[] = [
  {
    id: '1-basico', mod: 1, level: 'básico', title: 'Tu primera red local', min: 10,
    goal: 'Conectar un equipo a una red local, darle una dirección y probar que se comunica.', skills: ['cables', 'dirección IP', 'ping'],
    story: 'Una biblioteca tiene dos computadoras conectadas a un switch. Hoy llegó la tercera, PC3, y está en su mesa sin ningún cable.\nLas computadoras de la biblioteca usan direcciones que empiezan con 192.168.1 y la máscara 255.255.255.0.',
    topo: { dev: 'S1 switch 360 220;PC1 pc 160 100;PC2 pc 160 340;PC3 pc 580 220', wire: 'PC1 S1:f0/1;PC2 S1:f0/2', cfg: { PC1: 'ip 192.168.1.10/24', PC2: 'ip 192.168.1.20/24' } },
    tasks: [
      { text: 'Conecta PC3 con el switch S1.', check: c => c.linked('PC3', 'S1'), hints: ['En el panel de la izquierda hay una lista de cables. Elige uno y después toca los dos equipos.', 'Una PC y un switch son equipos distintos: se unen con cobre directo. El cable automático también lo resuelve.'] },
      { text: 'Dale a PC3 la dirección 192.168.1.30 con máscara 255.255.255.0.', check: c => c.is('PC3', '192.168.1.30/24'), hints: ['Toca PC3 y busca la sección IPv4 en Propiedades.', 'Escribe la dirección y la máscara, y pulsa Aplicar. La puerta de enlace puede quedar vacía.'] },
      { text: 'Desde la terminal de PC3, haz ping a PC1.', check: c => c.did('PC3', /^ping 192\.168\.1\.10\b/) && c.ping('PC3', 'PC1'), hints: ['Haz doble clic en PC3 para abrir su terminal.', 'Escribe ping seguido de la dirección de PC1.', 'La orden completa es: ping 192.168.1.10'] },
    ],
    result: 'PC3 recibe cuatro respuestas de PC1 y las tres computadoras pueden hablar entre ellas.',
    sol: [{ wire: 'PC3:FastEthernet0 S1:f0/3 straight' }, { on: 'PC3', run: 'ip 192.168.1.30/24' }, { on: 'PC3', cmd: 'ping 192.168.1.10' }],
    why: 'Para comunicarse en una red local hacen falta dos cosas: un camino físico y una dirección que los demás reconozcan como vecina.\nEl cable da el camino. La dirección 192.168.1.30 comparte los tres primeros números con las demás, y la máscara dice que esos tres son los que identifican la red.',
    errors: [['El ping dice «Host de destino inaccesible»', 'PC3 no encuentra a PC1. Revisa que el cable tenga los dos puntos en verde y que la dirección empiece con 192.168.1.'], ['Usar una dirección ocupada', 'Si repites la dirección de PC1 o PC2, aparece un aviso rojo de conflicto. Cada equipo necesita la suya.']],
    read: ['internet-y-redes-locales', 'dispositivos-conectados'],
  },
  {
    id: '1-intermedio', mod: 1, level: 'intermedio', title: 'La computadora que descarga lento', min: 15,
    goal: 'Medir el rendimiento de dos equipos y encontrar por qué uno es diez veces más lento.', skills: ['ancho de banda', 'rendimiento', 'velocidad de la placa'],
    story: 'En un estudio de video, ANA y LUIS bajan el mismo archivo del servidor. A ANA le tarda poco. LUIS espera unas diez veces más.\nEl cable de LUIS es nuevo y el switch es el mismo para los dos. El archivo se llama video.bin y está en 192.168.1.5.',
    topo: { dev: 'S1 switch 360 220;ANA pc 160 100;LUIS pc 160 340;SRV server 580 220', wire: 'ANA S1:f0/1;LUIS S1:f0/2;SRV S1:g0/1', cfg: { ANA: 'ip 192.168.1.11/24', LUIS: 'ip 192.168.1.12/24\nspeed 10', SRV: 'ip 192.168.1.5/24\nweb Estudio de video\nfile video.bin 600' } },
    tasks: [
      { text: 'Mide la descarga desde ANA con curl http://192.168.1.5/video.bin.', check: c => c.did('ANA', /^curl .*video\.bin/), hints: ['La orden curl pide un archivo por la web y muestra cuánto tardó.', 'Ábrela en la terminal de ANA y escribe la dirección completa del archivo.'] },
      { text: 'Mide la misma descarga desde LUIS y compara.', check: c => c.did('LUIS', /^curl .*video\.bin/), hints: ['Es la misma orden, en la terminal de LUIS.'] },
      { text: 'Corrige la causa para que LUIS descargue tan rápido como ANA.', check: c => { const a = c.web('ANA', 'http://192.168.1.5/video.bin'), b = c.web('LUIS', 'http://192.168.1.5/video.bin'); return a.ok && b.ok && (b.ms < a.ms * 1.5 || c.fail(`LUIS tarda ${Math.round(b.ms)} ms y ANA, ${Math.round(a.ms)} ms.`)); }, hints: ['Si el cable y el switch son iguales, la diferencia está en el equipo.', 'Diez veces más lento es una pista: hay dos velocidades de Ethernet que se diferencian justo en eso.', 'En las propiedades de LUIS, abre «Placa de red» y mira la velocidad.'] },
    ],
    result: 'Las dos computadoras bajan video.bin en un tiempo parecido.',
    sol: [{ on: 'ANA', cmd: 'curl http://192.168.1.5/video.bin' }, { on: 'LUIS', cmd: 'curl http://192.168.1.5/video.bin' }, { on: 'LUIS', run: 'speed auto' }],
    why: 'La placa de LUIS estaba fijada en 10 Mbps. El resto del camino admite 100 Mbps o más, pero el rendimiento lo marca el tramo más lento.\nEn automático, la placa y el switch acuerdan la mayor velocidad que los dos admiten.',
    errors: [['Fijar la velocidad en 100', 'También funciona aquí, pero si mañana cambias el switch quedará atada a ese número. Automático es la mejor opción salvo que tengas una razón.'], ['Culpar al servidor', 'Si el servidor fuera lento, lo sería para los dos. Comparar dos equipos permite descartar todo lo que comparten.']],
    read: ['ancho-de-banda-y-rendimiento', 'de-que-esta-hecha-la-demora'],
  },
  {
    id: '1-avanzado', mod: 1, level: 'avanzado', title: 'El tramo que frena todo el camino', min: 25,
    goal: 'Encontrar un cuello de botella midiendo cada tramo y separar la demora por capacidad de la demora por distancia.', skills: ['latencia', 'cuello de botella', 'enlace serial'],
    story: 'La sucursal usa un sistema que está en la central. El camino pasa por dos enlaces serial y una ciudad intermedia. Los empleados dicen que «Internet anda lento».\nEl proveedor asegura que contrataron 2 Mbps en los dos tramos. Alguien configuró uno de ellos con otra velocidad.',
    topo: { dev: 'PC1 pc 80 220;SUC router 220 220;MEDIO router 400 220;CEN router 580 220;SRV server 730 220', wire: 'PC1 SUC:g0/0;SUC:s0/0/0 MEDIO:s0/0/0 serial 60000;MEDIO:s0/0/1 CEN:s0/0/0 serial 90000;CEN:g0/0 SRV', cfg: {
      PC1: 'ip 10.1.0.10/24\ngw 10.1.0.1', SRV: 'ip 10.3.0.10/24\ngw 10.3.0.1\nweb Sistema central',
      SUC: 'int g0/0\nip address 10.1.0.1 255.255.255.0\nno shutdown\nint s0/0/0\nip address 10.0.12.1 255.255.255.252\nno shutdown\nip route 0.0.0.0 0.0.0.0 10.0.12.2',
      MEDIO: 'int s0/0/0\nip address 10.0.12.2 255.255.255.252\nno shutdown\nint s0/0/1\nip address 10.0.23.1 255.255.255.252\nclock rate 64000\nno shutdown\nip route 10.1.0.0 255.255.255.0 10.0.12.1\nip route 10.3.0.0 255.255.255.0 10.0.23.2',
      CEN: 'int s0/0/0\nip address 10.0.23.2 255.255.255.252\nno shutdown\nint g0/0\nip address 10.3.0.1 255.255.255.0\nno shutdown\nip route 0.0.0.0 0.0.0.0 10.0.23.1' } },
    tasks: [
      { text: 'Desde PC1, mide con ping el tiempo hasta cada router y hasta el servidor (10.3.0.10). Usa paquetes de 1000 bytes: ping -l 1000.', check: c => c.did('PC1', /^ping 10\.3\.0\.10/) && c.did('PC1', /^ping 10\.0\.12\.2/), hints: ['Empieza por 10.0.12.2, que es el router del medio, y sigue con el servidor.', 'La opción -l elige el tamaño: ping -l 1000 10.0.12.2. Un paquete grande hace visible la falta de capacidad.'] },
      { text: 'Encuentra el enlace lento y ponlo a 2000000 bits por segundo.', check: c => { const t = c.ms('PC1', '10.3.0.10', 1000); return t < 30 || c.fail(t === Infinity ? 'PC1 ya no llega al servidor.' : `Un ping de 1000 bytes al servidor todavía tarda ${Math.round(t)} ms.`); }, hints: ['Compara el tiempo hasta el router del medio con el tiempo hasta el servidor. El salto grande señala el tramo.', 'En un enlace serial, uno de los dos extremos marca la velocidad con clock rate. Míralo con show controllers o show running-config.', 'Está en la interfaz Serial0/0/1 de MEDIO.'] },
      { text: 'Vuelve a medir: haz ping de 32 bytes al servidor después del cambio.', check: c => (c.net.facts.filter(f => f.dev === 'PC1' && /^ping 10\.3\.0\.10/.test(f.cmd) && f.ok).length > 1) || c.fail('Falta la medición de después del cambio.'), hints: ['Sin -l, el ping usa 32 bytes. Lo que queda es casi todo distancia.'] },
    ],
    result: 'El ping de 1000 bytes al servidor baja de cientos de milisegundos a menos de 30.',
    sol: [{ on: 'PC1', cmd: 'ping -l 1000 10.0.12.2\nping -l 1000 10.3.0.10' }, { on: 'MEDIO', run: 'interface serial 0/0/1\nclock rate 2000000' }, { on: 'PC1', cmd: 'ping 10.3.0.10' }],
    why: 'Poner 8000 bits en un enlace de 64 kbps lleva 125 ms, y hay que hacerlo de ida y de vuelta. A 2 Mbps son 4 ms.\nLo que queda después del arreglo no se puede quitar con más capacidad: es el tiempo que tarda la señal en recorrer 150 km y volver.',
    errors: [['Cambiar bandwidth en lugar de clock rate', 'La orden bandwidth solo informa un número a los protocolos de enrutamiento. No acelera el enlace.'], ['Escribir clock rate en el otro extremo', 'El router responde que la orden solo vale en el lado DCE. El reloj lo da un solo extremo.']],
    read: ['ancho-de-banda-y-rendimiento', 'de-que-esta-hecha-la-demora', 'ver-la-distancia'],
  },
];
