import type { Lesson } from './curriculum';

/** Capítulos que amplían cada módulo. Se agregan al final de su lista de páginas: [profundización, casos resueltos]. */
const PAGES: Record<number, [Omit<Lesson, 'kind'>, Omit<Lesson, 'kind'>]> = {
  1: [
    { slug: 'de-que-esta-hecha-la-demora', title: 'De qué está hecha la demora', lead: 'Más megas no siempre es más rápido. La espera tiene cuatro partes, y solo una mejora al contratar más velocidad.' },
    { slug: 'casos-velocidad-y-datos', title: 'Casos: velocidad y datos', lead: 'Cuatro situaciones cotidianas resueltas con números: una descarga, un juego, una copia de seguridad y una señal que se corta.' },
  ],
  2: [
    { slug: 'como-se-sostiene-internet', title: 'Cómo se sostiene Internet', lead: 'Miles de redes privadas forman una sola. Qué acuerdos las unen y cómo se diseña algo para que siga andando cuando una pieza falla.' },
    { slug: 'casos-disenar-y-conectar', title: 'Casos: diseñar y conectar', lead: 'Una oficina, una clínica rural y un servicio caído. Qué equipos hacen falta, qué conexión conviene y dónde está el punto débil.' },
  ],
  3: [
    { slug: 'la-radio-por-dentro', title: 'La radio por dentro', lead: 'Qué significan las rayitas de señal, por qué una pared importa más que la distancia y cómo se turnan todos para usar el mismo aire.' },
    { slug: 'casos-senal-y-conexion', title: 'Casos: señal y conexión', lead: 'Leer los datos de una conexión Wi-Fi, entender un corte de audio y decidir cuándo confiar en una red ajena.' },
  ],
  4: [
    { slug: 'una-red-domestica-robusta', title: 'Una red doméstica robusta', lead: 'Cubrir toda la casa, separar los aparatos que no son de confianza y dar prioridad a lo que no puede esperar.' },
    { slug: 'casos-la-red-de-una-casa', title: 'Casos: la red de una casa', lead: 'Un plan completo para dos plantas, un dormitorio sin señal y un segundo router que rompe todo.' },
  ],
  5: [
    { slug: 'protocolos-en-accion', title: 'Protocolos en acción', lead: 'Qué estado recuerda cada extremo, qué pasa cuando un paquete no cabe y cómo leer una captura capa por capa.' },
    { slug: 'casos-leer-una-captura', title: 'Casos: leer una captura', lead: 'Nueve líneas de una captura cuentan toda la historia de una visita web. Aquí se leen una por una.' },
  ],
  6: [
    { slug: 'categorias-y-presupuestos', title: 'Categorías y presupuestos', lead: 'Qué promete el número de un cable, cómo viaja la corriente junto con los datos y cuánta luz se puede perder en una fibra.' },
    { slug: 'casos-elegir-y-probar-cables', title: 'Casos: elegir y probar cables', lead: 'Cablear una oficina, unir dos edificios y leer lo que dice un probador cuando algo está mal armado.' },
  ],
  7: [
    { slug: 'vlan-stp-y-duplex', title: 'VLAN, STP y dúplex', lead: 'Un switch puede partirse en varios, cortar un círculo por su cuenta y funcionar mal por un ajuste que nadie mira.' },
    { slug: 'casos-en-la-consola-del-switch', title: 'Casos: en la consola del switch', lead: 'Encontrar un equipo por su dirección MAC, leer contadores de errores y crear dos redes separadas en el mismo aparato.' },
  ],
  8: [
    { slug: 'mascaras-de-cualquier-tamano', title: 'Máscaras de cualquier tamaño', lead: 'El corte entre red y host no tiene por qué caer en un punto. Un método de tres pasos para resolver cualquier prefijo.' },
    { slug: 'casos-configurar-direcciones', title: 'Casos: configurar direcciones', lead: 'La misma dirección escrita en Windows, Linux y un router Cisco, y tres configuraciones con un error escondido.' },
  ],
  9: [
    { slug: 'subredes-a-medida-vlsm', title: 'Subredes a medida (VLSM)', lead: 'Una red de cien equipos y un enlace de dos no merecen el mismo bloque. Cómo repartir sin desperdiciar ni pisarse.' },
    { slug: 'casos-planes-de-direcciones', title: 'Casos: planes de direcciones', lead: 'Dos planes completos hechos paso a paso, y uno ajeno con dos subredes que se superponen.' },
  ],
  10: [
    { slug: 'tipos-de-direcciones-ipv6', title: 'Tipos de direcciones IPv6', lead: 'Cada interfaz tiene varias, y las primeras cifras dicen para qué sirve cada una. Además, cómo se configura un equipo solo.' },
    { slug: 'casos-ipv6-en-la-practica', title: 'Casos: IPv6 en la práctica', lead: 'Leer un ipconfig con cinco direcciones, repartir un /48 y activar IPv6 en un router.' },
  ],
  11: [
    { slug: 'dhcp-en-redes-grandes', title: 'DHCP en redes grandes', lead: 'Un solo servidor para veinte subredes, qué ocurre cuando la concesión envejece y cómo frenar a un servidor que nadie autorizó.' },
    { slug: 'casos-dhcp-paso-a-paso', title: 'Casos: DHCP paso a paso', lead: 'Configurarlo en un router Cisco, calcular la concesión de una cafetería y seguir la pista de un 169.254.' },
  ],
  12: [
    { slug: 'nat-a-fondo', title: 'NAT a fondo', lead: 'Cuatro nombres para dos direcciones, traducciones que caducan y qué hacer para que la puerta de salida no sea un punto débil.' },
    { slug: 'casos-puertas-y-traducciones', title: 'Casos: puertas y traducciones', lead: 'Configurar PAT, leer la tabla de un router y publicar un servidor que está detrás de dos traducciones.' },
  ],
  13: [
    { slug: 'arp-mas-alla-de-la-pregunta', title: 'ARP más allá de la pregunta', lead: 'Avisos que nadie pidió, routers que contestan por otros y por qué el primer ping suele perderse.' },
    { slug: 'casos-leer-tablas-arp', title: 'Casos: leer tablas ARP', lead: 'Una dirección duplicada, una tabla envenenada y el recorrido de un ping con todas sus direcciones.' },
  ],
  14: [
    { slug: 'como-piensa-un-router', title: 'Cómo piensa un router', lead: 'Dos caminos, dos fuentes y un criterio para desempatar. Y qué evita que un paquete perdido dé vueltas para siempre.' },
    { slug: 'casos-rutas-estaticas', title: 'Casos: rutas estáticas', lead: 'Unir dos oficinas, encontrar la ruta que falta y comunicar dos VLAN con un solo cable.' },
  ],
  15: [
    { slug: 'tcp-por-dentro', title: 'TCP por dentro', lead: 'Cómo termina una conexión, qué recuerda cada extremo y por qué TCP acelera de a poco y frena de golpe.' },
    { slug: 'casos-conexiones-y-puertos', title: 'Casos: conexiones y puertos', lead: 'Una conexión rechazada no es lo mismo que una sin respuesta. Cómo distinguirlas y qué indica cada una.' },
  ],
  16: [
    { slug: 'dns-http-y-correo-a-fondo', title: 'DNS, HTTP y correo a fondo', lead: 'Quién responde de verdad una consulta, qué cambió de HTTP/1.1 a HTTP/3 y cómo se comprueba que un correo no es falso.' },
    { slug: 'casos-servicios-que-fallan', title: 'Casos: servicios que fallan', lead: 'Un 502, un certificado vencido, un cambio de DNS que no llega y un correo que termina en la carpeta de spam.' },
  ],
  17: [
    { slug: 'metodo-de-diagnostico', title: 'Un método de diagnóstico', lead: 'Los comandos son herramientas. Lo que ahorra tiempo es el orden en que se usan y lo que se anota.' },
    { slug: 'casos-diagnosticos-completos', title: 'Casos: diagnósticos completos', lead: 'Cuatro reportes de usuarios, de la primera queja a la causa, con cada prueba y lo que descarta.' },
  ],
  201: [
    { slug: 'gigabit-sobre-cobre', title: 'Gigabit sobre cobre', lead: 'Cómo pasan mil millones de bits por segundo por un cable pensado para cien, y qué contadores mirar cuando algo sale mal.' },
    { slug: 'casos-la-sede-de-halimah', title: 'Casos: la sede de Halimah', lead: 'Tres edificios para unir, un enlace nuevo que no enciende, una falla que se va a almorzar y una copia que tarda diez veces más.' },
  ],
  202: [
    { slug: 'por-que-64-bytes', title: 'Por qué 64 bytes', lead: 'Ethernet rellena los mensajes demasiado cortos. La razón está en el largo del cable y en el tiempo que tarda una mala noticia en volver.' },
    { slug: 'casos-los-planos-de-la-sede', title: 'Casos: los planos de la sede', lead: 'Un plano que no coincide con la red, dos enlaces para repartir, una caja debajo de una mesa y una sala con demasiadas portátiles.' },
  ],
  203: [
    { slug: 'una-ruta-apoyada-en-otra', title: 'Una ruta apoyada en otra', lead: 'La tabla dice a quién entregarle el paquete, no por dónde salir. El router busca dos veces, y ahí se esconden varias fallas.' },
    { slug: 'casos-las-tablas-de-la-sede', title: 'Casos: las tablas de la sede', lead: 'Una VPN que conecta y no sirve, un paquete que rebota, un respaldo que nadie usa y una ruta que siempre es joven.' },
  ],
  204: [
    { slug: 'direcciones-que-nacen-y-vencen', title: 'Direcciones que nacen y vencen', lead: 'Tentativa, preferida, obsoleta. Por qué tu equipo tiene tantas direcciones y qué pasa cuando una ya tiene dueño.' },
    { slug: 'casos-ipv6-llega-a-la-sede', title: 'Casos: IPv6 llega a la sede', lead: 'Un router que no se presenta, teléfonos sin DNS, una segunda puerta que nadie instaló y un prefijo que no se va.' },
  ],
  205: [
    { slug: 'nd-mas-alla-de-la-pregunta', title: 'ND más allá de la pregunta', lead: 'Redirecciones, avisos que nadie pidió, engaños y una red tan grande que se vuelve un problema.' },
    { slug: 'casos-vecinos-que-no-contestan', title: 'Casos: vecinos que no contestan', lead: 'Un firewall demasiado estricto, vecinos que no lo son, una nota vieja y miles de equipos imaginarios.' },
  ],
  206: [
    { slug: 'cuando-el-arranque-se-detiene', title: 'Cuando el arranque se detiene', lead: 'El registro de configuración, una contraseña olvidada y cómo actualizar el sistema sin quedarte sin él.' },
    { slug: 'casos-la-sucursal-de-abuja', title: 'Casos: la sucursal de Abuja', lead: 'Una compra que se mide en vatios, un proveedor que fijó su puerto, una ruta que nadie guardó y un router que no vuelve.' },
  ],
  207: [
    { slug: 'dejar-pistas-antes-de-la-falla', title: 'Dejar pistas antes de la falla', lead: 'Registros, relojes en hora, supervisión y cambios con vuelta atrás. Lo que se prepara cuando todo funciona.' },
    { slug: 'casos-una-semana-de-soporte', title: 'Casos: una semana de soporte', lead: 'Una sala llena, una cámara congelada, una llamada de tres preguntas, una red que no vuelve y un DNS equivocado.' },
  ],
};

/** Cómo se nombra un módulo en las direcciones: «modulo-6» en el primer curso, «curso-2-modulo-1» en los demás. */
export const tag = (n: number | string) => (+n < 100 ? `modulo-${+n}` : `curso-${Math.floor(+n / 100)}-modulo-${+n % 100}`);

export const PRACTICE: Record<number, Lesson[]> = Object.fromEntries(Object.entries(PAGES).map(([n, [more, cases]]) => [n, [
  { ...more, kind: 'mas' },
  { ...cases, kind: 'mas' },
  { slug: `ejercicios-${tag(n)}`, title: 'Ejercicios', kind: 'ejercicios', lead: 'De menor a mayor dificultad, con corrección inmediata y el porqué de cada respuesta.' },
  { slug: `repaso-${tag(n)}`, title: 'Repaso y prueba', kind: 'repaso', lead: 'Lo que hay que recordar, lo que se suele confundir y una prueba para saber dónde estás.' },
] satisfies Lesson[]]));
