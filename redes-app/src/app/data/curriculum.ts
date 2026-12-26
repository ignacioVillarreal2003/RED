import type { IconName } from '../ui/icons';
import { PRACTICE } from './practice';
import { THEORY_2 } from './course-2';
import { VISUAL } from './visual';

/** Índice del sitio: única fuente para rutas, navegación y orden. */
export interface Lesson {
  slug: string;
  title: string;
  lead: string;
  /** Markdown que sirvió de referencia, relativo a redes-cisco/. */
  source?: string;
  /** Capítulos agregados a la teoría: ampliación, ejercicios o repaso. */
  kind?: 'mas' | 'ejercicios' | 'repaso' | 'visual';
}
/** Un curso reúne módulos. `n` también es la centena de sus módulos a partir del segundo. */
export interface Course {
  n: number;
  slug: string;
  title: string;
  summary: string;
  /** Texto completo de su página. */
  about: string;
  icon: IconName;
}

export interface Module {
  /** Identificador. En el primer curso coincide con su lugar; en los demás es curso × 100 + lugar (201 es el módulo 1 del curso 2). */
  n: number;
  title: string;
  /** Texto e icono de su tarjeta en la portada. */
  summary: string;
  icon: IconName;
  dir: string;
  lessons: Lesson[];
}
export const COURSES: Course[] = [
  {
    n: 1, slug: 'conceptos-basicos-de-redes', title: 'Conceptos básicos de redes', icon: 'cloud',
    summary: 'Qué viaja por una red, por dónde, quién lo mueve y cómo se arma, se configura y se prueba una red pequeña.',
    about: 'Los conceptos básicos de las redes de computadoras y cómo funcionan. Empieza con un bit que viaja por un cable y termina con las herramientas para encontrar una falla.',
  },
  {
    n: 2, slug: 'direccionamiento-y-solucion-de-problemas', title: 'Direccionamiento de red y solución de problemas básicos', icon: 'diagnose',
    summary: 'Las capas física, de enlace de datos y de red a fondo, el cálculo de direcciones IP y un método para resolver problemas.',
    about: 'Los conceptos clave del direccionamiento IP y la resolución de problemas básicos. Muestra cómo las capas física, de enlace de datos y de red trabajan juntas para unir dos extremos, y cómo mantener una red en funcionamiento. Forma parte del trayecto profesional Network Technician.',
  },
];

export interface LessonRef extends Lesson { module: Module; path: string }

const THEORY: Module[] = [
  {
    n: 1, title: 'Comunicación en un mundo conectado', icon: 'cloud',
    summary: 'Qué es Internet, qué se conecta a ella y cómo un mensaje se convierte en bits y señales.',
    dir: 'modulo-01-mundo-conectado',
    lessons: [
      { slug: 'internet-y-redes-locales', title: 'Internet y redes locales', source: '01-tipos-de-red.md', lead: 'Una red es un acuerdo entre dispositivos. Internet es ese mismo acuerdo, repetido entre miles de redes que no tienen dueño común.' },
      { slug: 'dispositivos-conectados', title: 'Dispositivos conectados', source: '02-dispositivos-conectados.md', lead: 'Un refrigerador, un reloj y un marcapasos pueden formar parte de una red. Lo interesante es qué ganan con eso y cómo toman decisiones.' },
      { slug: 'datos-y-bits', title: 'Datos y bits', source: '03-datos-y-bits.md', lead: 'Fotos, mensajes y canciones terminan convertidos en lo mismo: una fila de ceros y unos. Aquí se ve por qué alcanza con dos símbolos.' },
      { slug: 'senales-y-medios', title: 'Señales y medios', source: '04-transmision-de-senales.md', lead: 'Un bit no pesa ni se mueve. Para que llegue a otro lugar hay que convertirlo en voltaje, luz u ondas de radio.' },
      { slug: 'ancho-de-banda-y-rendimiento', title: 'Ancho de banda y rendimiento', source: '05-ancho-de-banda-y-rendimiento.md', lead: 'Contratar 100 Mbps no garantiza recibir 100 Mbps. La diferencia se explica con tres ideas: capacidad, rendimiento y latencia.' },
    ],
  },
  {
    n: 2, title: 'Componentes, tipos y conexiones', icon: 'router',
    summary: 'Quién pide y quién responde, qué hace cada equipo y cómo se llega al proveedor.',
    dir: 'modulo-02-componentes-y-conexiones',
    lessons: [
      { slug: 'clientes-y-servidores', title: 'Clientes y servidores', source: '01-clientes-y-servidores.md', lead: 'Cada página, correo o archivo que se abre es la respuesta a una solicitud. Entender quién pide y quién responde ordena todo lo demás.' },
      { slug: 'redes-entre-pares', title: 'Redes entre pares', source: '02-redes-entre-pares.md', lead: '¿Y si no hubiera un servidor central? En una red entre pares, cada equipo pide y también responde.' },
      { slug: 'componentes-de-la-red', title: 'Componentes de la red', source: '03-componentes-de-red.md', lead: 'Toda red, desde la de una casa hasta la de un país, se arma con tres tipos de piezas: extremos, intermediarios y medios.' },
      { slug: 'conectividad-al-isp', title: 'Conectividad al ISP', source: '04-conectividad-isp.md', lead: 'Cable, DSL, fibra, celular o satélite: todas llevan a Internet, pero cada una falla y brilla en lugares distintos.' },
    ],
  },
  {
    n: 3, title: 'Redes inalámbricas y móviles', icon: 'tower',
    summary: 'Red celular, Wi-Fi, Bluetooth, GPS y NFC: para qué sirve cada una y cómo usarlas con seguridad.',
    dir: 'modulo-03-redes-inalambricas-moviles',
    lessons: [
      { slug: 'redes-inalambricas', title: 'Las radios de un teléfono', source: '01-redes-inalambricas.md', lead: 'Celular, Wi-Fi, Bluetooth, NFC y GPS conviven en el mismo aparato. Cada tecnología cubre una distancia y resuelve un problema distinto.' },
      { slug: 'wifi-y-datos-moviles', title: 'Wi-Fi y datos móviles', source: '02-wifi-y-datos-moviles.md', lead: 'El teléfono decide solo a qué red conectarse. Conviene saber con qué criterio lo hace, y qué riesgos hay cuando la red es ajena.' },
      { slug: 'bluetooth', title: 'Bluetooth', source: '03-bluetooth.md', lead: 'Conectar un auricular parece magia porque el trabajo difícil ocurre una sola vez: durante el emparejamiento.' },
    ],
  },
  {
    n: 4, title: 'Crear una red doméstica', icon: 'house',
    summary: 'Elegir los equipos, conectarlos, configurar el router y proteger la red de una casa.',
    dir: 'modulo-04-red-domestica',
    lessons: [
      { slug: 'componentes-red-domestica', title: 'Componentes de una red doméstica', source: '01-componentes-red-domestica.md', lead: 'La caja de la sala no es una sola cosa. Adentro conviven un router, un switch y un punto de acceso.' },
      { slug: 'tecnologias-del-hogar', title: 'Tecnologías de red en el hogar', source: '02-tecnologias-del-hogar.md', lead: 'Aire o cable, 2.4 o 5 GHz, cobre o fibra. Cada elección cambia alcance por velocidad, o comodidad por estabilidad.' },
      { slug: 'estandares-wifi', title: 'Estándares Wi-Fi', source: '03-estandares-wifi.md', lead: 'Un teléfono de una marca habla con un router de otra gracias a un documento con nombre poco amable: IEEE 802.11.' },
      { slug: 'configurar-router', title: 'Configurar un router doméstico', source: '04-configurar-router.md', lead: 'Un router recién sacado de la caja funciona, pero con las llaves que conoce todo el mundo. Configurarlo es cambiar esas llaves.' },
      { slug: 'practica-packet-tracer', title: 'Práctica en Packet Tracer', source: '05-practica-packet-tracer.md', lead: 'Una casa, un proveedor de cable y siete pasos. Una práctica que reúne casi todos los temas.' },
    ],
  },
  {
    n: 5, title: 'Principios de comunicación', icon: 'stack',
    summary: 'Qué reglas siguen los dispositivos para entenderse, quién las escribe y cómo se organizan en capas.',
    dir: 'modulo-05-principios-de-comunicacion',
    lessons: [
      { slug: 'protocolos-de-comunicacion', title: 'Protocolos de comunicación', source: '01-protocolos-de-comunicacion.md', lead: 'Antes de decir algo hay que acordar cómo decirlo. Entre personas se hace sin pensar; entre computadoras, cada detalle debe estar escrito.' },
      { slug: 'la-burbuja-de-un-dispositivo', title: 'La burbuja de un dispositivo', source: '02-la-burbuja-de-un-dispositivo.md', lead: 'Tu computadora no ve la red. Conoce unos pocos datos sobre sí misma, y con eso le alcanza para llegar a cualquier lugar del mundo.' },
      { slug: 'estandares-de-comunicacion', title: 'Estándares de comunicación', source: '03-estandares-de-comunicacion.md', lead: 'Equipos de marcas distintas se entienden porque leyeron los mismos documentos. Aquí se ve quién los escribe y cómo.' },
      { slug: 'la-pila-de-protocolos', title: 'La pila de protocolos', source: '04-la-pila-de-protocolos.md', lead: 'Una página web llega gracias a varios protocolos que trabajan juntos. Cada uno agrega su parte y confía en los demás.' },
      { slug: 'modelos-tcp-ip-y-osi', title: 'Modelos TCP/IP y OSI', source: '05-modelos-tcp-ip-y-osi.md', lead: 'Cuatro capas o siete: dos maneras de ordenar el mismo trabajo. Una describe lo que Internet usa; la otra da las palabras para explicarlo.' },
    ],
  },
  {
    n: 6, title: 'Medios de red', icon: 'cable',
    summary: 'Cobre, fibra y aire: qué hay dentro de cada cable, hasta dónde llega y cómo elegir entre ellos.',
    dir: 'modulo-06-medios-de-red',
    lessons: [
      { slug: 'tres-tipos-de-medios', title: 'Tres tipos de medios', source: '01-tres-tipos-de-medios.md', lead: 'Electricidad, luz o radio: todo mensaje viaja por uno de estos tres caminos. Elegir bien depende de cuatro preguntas.' },
      { slug: 'cable-de-par-trenzado', title: 'Cable de par trenzado', source: '02-cable-de-par-trenzado.md', lead: 'El cable de red más usado del mundo es barato, flexible y sencillo. Su calidad depende de unos pocos milímetros en cada punta.' },
      { slug: 'cable-coaxial', title: 'Cable coaxial', source: '03-cable-coaxial.md', lead: 'Un solo hilo de cobre envuelto en capas. Estuvo en las primeras redes y hoy trae la televisión, y muchas veces Internet, hasta la casa.' },
      { slug: 'cable-de-fibra-optica', title: 'Cable de fibra óptica', source: '04-cable-de-fibra-optica.md', lead: 'Vidrio que transporta luz. Llega más lejos que cualquier cable de cobre y no le afecta la interferencia eléctrica.' },
    ],
  },
  {
    n: 7, title: 'La capa de acceso', icon: 'envelope',
    summary: 'Cómo se empaqueta un mensaje en una trama Ethernet y cómo un switch la entrega a quien corresponde.',
    dir: 'modulo-07-capa-de-acceso',
    lessons: [
      { slug: 'encapsulacion', title: 'Encapsulación', source: '01-encapsulacion.md', lead: 'Una carta necesita un sobre, y un mensaje de red también. Lo que hay adentro no cambia; el sobre depende de quién lo transporte.' },
      { slug: 'trama-de-ethernet', title: 'La trama de Ethernet', source: '02-trama-de-ethernet.md', lead: 'El molde en el que viajan todos los datos de una red local: a quién van, quién los envía, qué son y cómo saber si llegaron bien.' },
      { slug: 'switches-ethernet', title: 'Switches Ethernet', source: '03-switches-ethernet.md', lead: 'Lee dos direcciones, consulta una tabla y elige un puerto. Lo hace millones de veces por segundo y nadie lo nota.' },
      { slug: 'tablas-de-direcciones-mac', title: 'Tablas de direcciones MAC', source: '04-tablas-de-direcciones-mac.md', lead: 'Nadie le enseña a un switch dónde está cada equipo. Lo deduce al ver pasar las tramas.' },
    ],
  },
  {
    n: 8, title: 'El Protocolo de Internet', icon: 'pin',
    summary: 'Qué es una dirección IPv4, cómo se escribe y qué dice sobre la red en la que está cada equipo.',
    dir: 'modulo-08-protocolo-de-internet',
    lessons: [
      { slug: 'la-direccion-ipv4', title: 'La dirección IPv4', source: '01-direccion-ipv4.md', lead: 'El domicilio de un equipo en la red. Sin uno propio no hay a quién responderle.' },
      { slug: 'octetos-y-notacion-decimal', title: 'Octetos y notación decimal', source: '02-octetos-y-notacion-decimal.md', lead: 'Cómo treinta y dos ceros y unos se convierten en cuatro números que se pueden recordar.' },
      { slug: 'estructura-de-la-direccion', title: 'La estructura de la dirección', source: '03-estructura-de-la-direccion.md', lead: 'Una parte dice en qué red estás y la otra, quién eres ahí adentro.' },
      { slug: 'redes-y-hosts', title: 'Redes y hosts', source: '04-redes-y-hosts.md', lead: 'La máscara marca el corte entre red y host, y gracias a ese corte Internet cabe en la memoria de un router.' },
    ],
  },
  {
    n: 9, title: 'IPv4 y segmentación de redes', icon: 'split',
    summary: 'A quién puede dirigirse un paquete, qué tipos de direcciones existen y por qué conviene dividir una red.',
    dir: 'modulo-09-ipv4-y-segmentacion',
    lessons: [
      { slug: 'unidifusion-difusion-multidifusion', title: 'Unidifusión, difusión y multidifusión', source: '01-unidifusion-difusion-y-multidifusion.md', lead: 'Hablarle a uno, a todos o a un grupo: lo decide la dirección de destino.' },
      { slug: 'direcciones-publicas-y-privadas', title: 'Direcciones públicas y privadas', source: '02-direcciones-publicas-y-privadas.md', lead: 'Por qué millones de equipos comparten la misma dirección y cómo consiguen salir a Internet.' },
      { slug: 'direcciones-de-uso-especial', title: 'Direcciones de uso especial', source: '03-direcciones-de-uso-especial.md', lead: 'Algunas direcciones no llevan a ningún lugar, y justamente por eso son útiles.' },
      { slug: 'clases-y-asignacion', title: 'Clases y asignación', source: '04-clases-y-asignacion.md', lead: 'Cómo se repartieron las direcciones, por qué se desperdiciaron tantas y quién las entrega hoy.' },
      { slug: 'dominios-de-difusion', title: 'Dominios de difusión', source: '05-dominios-de-difusion.md', lead: 'Hasta dónde se escucha un mensaje para todos, y cómo dividir una red para que haya menos ruido.' },
      { slug: 'por-que-segmentar', title: 'Razones para segmentar', source: '06-razones-para-segmentar.md', lead: 'Una red dividida funciona mejor, se controla mejor y falla de a partes.' },
    ],
  },
  {
    n: 10, title: 'Direccionamiento IPv6', icon: 'hex',
    summary: 'Por qué IPv4 no alcanza, cómo conviven las dos versiones y cómo se lee y se abrevia una dirección IPv6.',
    dir: 'modulo-10-direccionamiento-ipv6',
    lessons: [
      { slug: 'por-que-ipv6', title: 'Por qué hace falta IPv6', source: '01-necesidad-de-ipv6.md', lead: 'Las direcciones IPv4 se terminaron. Su reemplazo tiene tantas que cuesta imaginarlas.' },
      { slug: 'convivencia-ipv4-ipv6', title: 'Convivencia de IPv4 e IPv6', source: '02-coexistencia-de-ipv4-e-ipv6.md', lead: 'Dos versiones que no se entienden comparten la misma Internet. Hay tres maneras de comunicarlas.' },
      { slug: 'hexadecimal-y-hextetos', title: 'Hexadecimal y hextetos', source: '03-hexadecimal-y-hextetos.md', lead: 'Cómo se escriben 128 bits con 32 dígitos y qué es cada grupo.' },
      { slug: 'acortar-direcciones-ipv6', title: 'Acortar direcciones IPv6', source: '04-reglas-para-acortar.md', lead: 'Dos reglas para que una dirección de 39 caracteres quede en unos pocos.' },
    ],
  },
  {
    n: 11, title: 'Direcciones con DHCP', icon: 'ticket',
    summary: 'Cómo consigue su dirección cada equipo, quién la reparte y cómo se configura el servicio.',
    dir: 'modulo-11-direccionamiento-dinamico-con-dhcp',
    lessons: [
      { slug: 'direcciones-estaticas-y-dinamicas', title: 'Direcciones estáticas y dinámicas', source: '01-direcciones-estaticas-y-dinamicas.md', lead: 'Escribir la dirección a mano o dejar que un servidor la reparta: cuándo conviene cada opción.' },
      { slug: 'servidores-dhcp', title: 'Servidores DHCP', source: '02-servidores-dhcp.md', lead: 'Quién reparte las direcciones en una casa, una cafetería o una empresa.' },
      { slug: 'los-mensajes-de-dhcp', title: 'Los mensajes de DHCP', source: '03-como-funciona-dhcp.md', lead: 'Cuatro mensajes para conseguir una dirección y dos para conservarla.' },
      { slug: 'configurar-servicio-dhcp', title: 'Configurar el servicio DHCP', source: '04-configurar-el-servicio-dhcp.md', lead: 'Activar el servicio, elegir el rango y comprobar que los equipos se comuniquen.' },
    ],
  },
  {
    n: 12, title: 'Puertas de enlace y NAT', icon: 'door',
    summary: 'Cómo sale un mensaje de su red, qué hace el router en la frontera y cómo se traducen las direcciones.',
    dir: 'modulo-12-puertas-de-enlace',
    lessons: [
      { slug: 'puerta-de-enlace-predeterminada', title: 'La puerta de enlace predeterminada', source: '01-puerta-de-enlace-predeterminada.md', lead: 'Cómo decide tu equipo si un mensaje se queda en casa o tiene que salir.' },
      { slug: 'routers-como-puertas-de-enlace', title: 'Routers como puertas de enlace', source: '02-routers-como-puertas-de-enlace.md', lead: 'Un router tiene una puerta en cada red, y cada equipo debe usar la suya.' },
      { slug: 'limite-entre-redes', title: 'El límite entre redes', source: '03-limite-entre-redes.md', lead: 'Qué queda adentro, qué queda afuera y qué ocurre cuando los dos lados se confunden.' },
      { slug: 'traduccion-de-direcciones-nat', title: 'Traducción de direcciones (NAT)', source: '04-traduccion-de-direcciones-nat.md', lead: 'Cómo una dirección que no existe en Internet logra enviar y recibir.' },
    ],
  },
  {
    n: 13, title: 'El proceso ARP', icon: 'ask',
    summary: 'Para qué sirven las direcciones MAC e IP, y cómo un equipo averigua una cuando solo conoce la otra.',
    dir: 'modulo-13-proceso-arp',
    lessons: [
      { slug: 'direccion-mac-y-direccion-ip', title: 'Dirección MAC y dirección IP', source: '01-destino-en-la-misma-red.md', lead: 'Por qué un mismo equipo necesita dos direcciones y qué hace cada una.' },
      { slug: 'destino-en-otra-red', title: 'Destino en otra red', source: '02-destino-en-red-remota.md', lead: 'Qué cambia y qué se mantiene cuando un paquete cruza varios routers.' },
      { slug: 'difusion-ethernet', title: 'Difusión Ethernet', source: '03-difusion-ethernet.md', lead: 'Una dirección para hablarles a todos, y los equipos que deciden hasta dónde llega.' },
      { slug: 'como-funciona-arp', title: 'Cómo funciona ARP', source: '04-como-funciona-arp.md', lead: 'Una pregunta a toda la red, una sola respuesta y una tabla para recordarla.' },
    ],
  },
  {
    n: 14, title: 'Enrutamiento entre redes', icon: 'signpost',
    summary: 'Por qué se divide una red, cómo elige el router cada camino y qué hace falta para que todo quede conectado.',
    dir: 'modulo-14-enrutamiento-entre-redes',
    lessons: [
      { slug: 'dividir-la-red-local', title: 'Dividir la red local', source: '01-dividir-la-red-local.md', lead: 'Por qué una red que crece termina separada en varias, y qué equipo hace el corte.' },
      { slug: 'necesidad-del-enrutamiento', title: 'La necesidad del enrutamiento', source: '02-necesidad-del-enrutamiento.md', lead: 'Qué lee un switch, qué lee un router y cuándo no alcanza con el primero.' },
      { slug: 'mensajes-dentro-y-entre-redes', title: 'Mensajes dentro y entre redes', source: '03-mensajes-dentro-y-entre-redes.md', lead: 'El recorrido completo de un paquete, con cada decisión y cada cambio de dirección.' },
      { slug: 'tabla-de-enrutamiento', title: 'La tabla de enrutamiento', source: '04-tabla-de-enrutamiento.md', lead: 'La lista con la que un router decide por dónde enviar cada paquete.' },
      { slug: 'crear-una-lan', title: 'Crear una LAN', source: '05-crear-una-lan.md', lead: 'Un segmento o varios, y qué necesita cada equipo para comunicarse con todos.' },
    ],
  },
  {
    n: 15, title: 'TCP y UDP', icon: 'parcels',
    summary: 'Cuándo conviene esperar un dato perdido, cómo lo recupera TCP y para qué sirven los puertos.',
    dir: 'modulo-15-tcp-y-udp',
    lessons: [
      { slug: 'tcp-y-udp', title: 'TCP y UDP', source: '01-tcp-y-udp.md', lead: 'Dos maneras de reaccionar cuando la red pierde datos, y cuándo conviene cada una.' },
      { slug: 'como-trabaja-tcp', title: 'Cómo trabaja TCP', source: '02-como-trabaja-tcp.md', lead: 'Números, confirmaciones y una ventana que se adapta a la calidad de la conexión.' },
      { slug: 'numeros-de-puerto', title: 'Números de puerto', source: '03-numeros-de-puerto.md', lead: 'Cómo sabe un servidor qué servicio le piden, y tu equipo, a qué programa responder.' },
      { slug: 'sockets-y-netstat', title: 'Sockets y netstat', source: '04-sockets-y-netstat.md', lead: 'Qué distingue a una conexión de todas las demás y cómo ver las que tienes abiertas.' },
    ],
  },
  {
    n: 16, title: 'Servicios de aplicación', icon: 'services',
    summary: 'Qué hay detrás de una página, un correo, un archivo o una llamada: quién lo pide, quién responde y con qué reglas.',
    dir: 'modulo-16-servicios-de-la-capa-de-aplicacion',
    lessons: [
      { slug: 'interaccion-cliente-servidor', title: 'Interacción cliente-servidor', source: '01-interaccion-cliente-servidor.md', lead: 'Qué ocurre entre que pides algo y lo recibes, y qué servicio atiende cada pedido.' },
      { slug: 'partes-de-una-uri', title: 'Partes de una URI', source: '02-partes-de-una-uri.md', lead: 'Qué instrucción da cada trozo de una dirección, y cómo reconocer una falsa.' },
      { slug: 'sistema-de-nombres-de-dominio', title: 'Sistema de nombres de dominio', source: '03-sistema-de-nombres-de-dominio.md', lead: 'Cómo un nombre se convierte en una dirección IP, y cómo comprobarlo con nslookup.' },
      { slug: 'http-y-html', title: 'HTTP y HTML', source: '04-http-y-html.md', lead: 'El protocolo que trae la página, el lenguaje que la describe y qué agrega HTTPS.' },
      { slug: 'transferencia-ftp', title: 'Transferencia de archivos con FTP', source: '05-transferencia-de-archivos.md', lead: 'Una conexión para las órdenes y otra para los archivos, en modo activo o pasivo.' },
      { slug: 'telnet-y-ssh', title: 'Telnet y SSH', source: '06-telnet-y-ssh.md', lead: 'Cómo usar un equipo a distancia, y por qué uno de los dos ya casi no se recomienda.' },
      { slug: 'correo-electronico', title: 'Correo electrónico', source: '07-correo-electronico.md', lead: 'El recorrido de un mensaje entre servidores, y dónde queda después de leerlo.' },
      { slug: 'mensajeria-y-voz', title: 'Mensajería y voz', source: '08-mensajeria-y-voz.md', lead: 'Chats y llamadas por la red, con intermediarios que casi nunca se ven.' },
    ],
  },
  {
    n: 17, title: 'Utilidades de prueba', icon: 'diagnose',
    summary: 'Los comandos que ayudan a encontrar una falla: qué preguntan, cómo se leen y cuándo engañan.',
    dir: 'modulo-17-utilidades-de-prueba-de-red',
    lessons: [
      { slug: 'utilidades-de-red', title: 'Utilidades de red', source: '01-utilidades-de-red.md', lead: 'Cinco comandos que ya tienes instalados y la pregunta que responde cada uno.' },
      { slug: 'comando-ipconfig', title: 'El comando ipconfig', source: '02-comando-ipconfig.md', lead: 'Cómo leer la configuración de tu equipo, reconocer lo que está mal y renovarla.' },
      { slug: 'comando-ping', title: 'El comando ping', source: '03-comando-ping.md', lead: 'Qué mide un eco, qué significan sus datos y qué opciones vale la pena conocer.' },
      { slug: 'interpretar-los-resultados', title: 'Interpretar los resultados', source: '04-interpretar-los-resultados.md', lead: 'Cómo pasar de unas pocas pruebas al lugar donde está el problema.' },
    ],
  },
];

/** La teoría de cada módulo, seguida de sus capítulos de ampliación y práctica. */
export const MODULES: Module[] = [...THEORY, ...THEORY_2].map(m => ({ ...m, lessons: [...m.lessons, ...PRACTICE[m.n], ...VISUAL[m.n]] }));

export const LESSONS: LessonRef[] = MODULES.flatMap(m =>
  m.lessons.map(l => ({ ...l, module: m, path: `/${l.slug}` })));

export const courseOf = (n: number): Course => COURSES[n < 100 ? 0 : Math.floor(n / 100) - 1];
/** Lugar del módulo dentro de su curso. */
export const place = (n: number) => n % 100;
export const modulesOf = (course: number) => MODULES.filter(m => courseOf(m.n).n === course);

export const findLesson = (slug: string): LessonRef => {
  const found = LESSONS.find(l => l.slug === slug);
  if (!found) throw new Error(`Página desconocida: ${slug}`);
  return found;
};

/** Los colores son cuatro, como los pares del cable. A partir del quinto módulo se repiten en orden. */
export const tone = (n: number) => (n - 1) % 4 + 1;
