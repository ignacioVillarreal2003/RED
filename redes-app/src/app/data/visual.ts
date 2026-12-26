import type { Lesson } from './curriculum';

/** Capítulos de «Ver y experimentar»: dos por módulo, cada uno con una visualización propia de `src/app/viz`. */
const PAGES: Record<number, Omit<Lesson, 'kind'>[]> = {
  1: [
    { slug: 'ver-la-distancia', title: 'La distancia, a escala', lead: 'Un globo, dos ciudades y un pulso de luz que va y vuelve. Hay una demora que ningún plan de Internet puede quitar.' },
    { slug: 'el-bit-en-el-osciloscopio', title: 'El bit en el osciloscopio', lead: 'La señal que llega nunca es tan limpia como la que salió. Cambia la velocidad, el cable y el ruido, y mira cuándo se confunden los bits.' },
  ],
  2: [
    { slug: 'dentro-de-un-centro-de-datos', title: 'Dentro de un centro de datos', lead: 'Una sala en tres dimensiones que puedes romper. Corta la luz, apaga el frío o quita una fibra, y mira qué resiste.' },
    { slug: 'la-hora-pico-del-barrio', title: 'La hora pico del barrio', lead: 'Todas las casas de la cuadra comparten el mismo enlace. Mueve la hora y descubre por qué la conexión afloja a la noche.' },
  ],
  3: [
    { slug: 'la-forma-de-una-antena', title: 'La forma de una antena', lead: 'Una antena no irradia una esfera. Mira en tres dimensiones hacia dónde va la energía y por qué el piso de arriba queda sin señal.' },
    { slug: 'turnos-en-el-aire', title: 'Turnos en el aire', lead: 'Nadie dirige el tránsito del Wi-Fi. Cada equipo espera un número al azar, y aun así se entienden. Hasta que dos no se oyen.' },
  ],
  4: [
    { slug: 'el-router-por-dentro', title: 'El router, por dentro', lead: 'Abre un router doméstico sin destornillador. Separa sus piezas y sigue el recorrido de los datos de chip en chip.' },
    { slug: 'todos-conectados-a-la-vez', title: 'Todos conectados a la vez', lead: 'Una copia de seguridad en segundo plano arruina una partida. No falta velocidad: sobra cola.' },
  ],
  5: [
    { slug: 'viaje-entre-capas', title: 'Un viaje entre capas', lead: 'Sigue un mensaje mientras baja por una pila, cruza un switch y un router, y sube por la otra. Mira qué envoltura cambia y cuál no.' },
    { slug: 'esperar-y-repetir', title: 'Esperar, confirmar, repetir', lead: 'Las reglas mínimas para hablar por un medio que pierde mensajes. Ajusta la espera y la ventana hasta que funcione bien.' },
  ],
  6: [
    { slug: 'cables-en-tres-dimensiones', title: 'Los cables, en tres dimensiones', lead: 'Pela un cable capa por capa y mira la señal viajar por dentro: dos hilos opuestos, un campo cerrado o luz que rebota.' },
    { slug: 'el-eco-que-encuentra-la-falla', title: 'El eco que encuentra la falla', lead: 'Un cable cortado dentro de una pared se localiza desde la punta. Envía un pulso, mide el eco y calcula a cuántos metros está.' },
  ],
  7: [
    { slug: 'la-matriz-de-un-switch', title: 'La matriz de un switch', lead: 'Entra en un switch y mira varias tramas cruzar al mismo tiempo. Después envía todo a un solo puerto y observa la cola.' },
    { slug: 'la-tormenta-de-difusion', title: 'La tormenta de difusión', lead: 'Un cable de más puede dejar sin red a una oficina entera en segundos. Provócalo aquí y después evítalo.' },
  ],
  8: [
    { slug: 'cada-paquete-por-su-cuenta', title: 'Cada paquete por su cuenta', lead: 'Numera los paquetes y suéltalos en una malla de routers. Algunos se adelantan, otros se pierden, y a IP no le preocupa.' },
    { slug: 'cuando-el-paquete-no-cabe', title: 'Cuando el paquete no cabe', lead: 'Cada enlace tiene un tamaño máximo. Achica uno, mira cómo se parte el paquete y descubre por qué hoy se prefiere no hacerlo.' },
  ],
  9: [
    { slug: 'la-ciudad-de-256-direcciones', title: 'La ciudad de 256 direcciones', lead: 'Una red completa como una maqueta: cada bloque es una dirección. Mueve el prefijo y mira cómo la ciudad se divide en barrios.' },
    { slug: 'el-rompecabezas-de-las-subredes', title: 'El rompecabezas de las subredes', lead: 'Cuatro áreas, 256 direcciones y un orden equivocado que lo arruina todo. Acomoda bloques de distinto tamaño.' },
  ],
  10: [
    { slug: 'bajar-por-ipv6', title: 'Bajar por el espacio IPv6', lead: 'Treinta y dos peldaños, dieciséis opciones en cada uno. Baja por una dirección IPv6 y mira quién decide cada tramo.' },
    { slug: 'una-direccion-que-se-arma-sola', title: 'Una dirección que se arma sola', lead: 'Sin servidor y sin configurar nada, un equipo consigue una dirección IPv6 válida en todo el mundo. Míralo pieza por pieza.' },
  ],
  11: [
    { slug: 'dos-servidores-una-red', title: 'Dos servidores en la misma red', lead: 'El cliente acepta la primera oferta que llega. Si la primera es la de un intruso, todo parece funcionar.' },
    { slug: 'el-cafe-sin-direcciones', title: 'El café que se quedó sin direcciones', lead: 'Cien direcciones, sesenta clientes por hora y un plazo de ocho horas. Encuentra por qué nadie nuevo puede conectarse.' },
  ],
  12: [
    { slug: 'la-aduana-de-la-red', title: 'La aduana de la red', lead: 'Sigue un paquete mientras cruza el router y cambia de dirección. Después mira cómo la respuesta encuentra el camino de vuelta.' },
    { slug: 'la-puerta-que-se-cierra-sola', title: 'La puerta que se cierra sola', lead: 'El router olvida las conversaciones calladas. Ajusta cada cuánto habla la aplicación y mira qué mensajes se pierden.' },
  ],
  13: [
    { slug: 'un-grito-y-una-respuesta', title: 'Un grito y una respuesta', lead: 'Una pregunta para todos, una respuesta para uno. ARP en una sala, con los cables a la vista.' },
    { slug: 'el-que-se-mete-en-el-medio', title: 'El que se mete en el medio', lead: 'ARP cree cualquier respuesta. Mira cómo un atacante desvía el tráfico sin cortar nada, y prueba tres defensas.' },
  ],
  14: [
    { slug: 'el-relieve-de-las-rutas', title: 'El relieve de las rutas', lead: 'Pon cada router a la altura de lo que cuesta llegar al destino. Los paquetes bajan solos, como el agua.' },
    { slug: 'el-rumor-que-cuenta-hasta-16', title: 'El rumor que cuenta hasta 16', lead: 'Tres routers se cuentan a qué distancia está una red. Córtala y mira cómo una noticia vieja sobrevive.' },
  ],
  15: [
    { slug: 'tcp-y-udp-en-paralelo', title: 'TCP y UDP, en paralelo', lead: 'Los mismos datos, las mismas pérdidas, dos carriles. Uno espera lo que falta; el otro sigue sin mirar atrás.' },
    { slug: 'los-dientes-de-la-sierra', title: 'Los dientes de la sierra', lead: 'TCP no sabe cuánto puede enviar. Lo averigua empujando hasta que algo se pierde. Míralo negociar con otra conexión.' },
  ],
  16: [
    { slug: 'preguntar-de-arriba-hacia-abajo', title: 'Preguntar de arriba hacia abajo', lead: 'Un nombre se resuelve bajando por un árbol de servidores. Acompaña la consulta nivel por nivel.' },
    { slug: 'la-cascada-de-una-pagina', title: 'La cascada de una página', lead: 'Una página son decenas de pedidos. Mira cuándo empieza y termina cada uno, y qué ayuda más: velocidad o cercanía.' },
  ],
  17: [
    { slug: 'encuentra-la-falla', title: 'Encuentra la falla', lead: 'Algo se rompió entre tu equipo y el sitio. Tienes seis pruebas y cinco sospechosos.' },
    { slug: 'el-pulso-de-la-red', title: 'El pulso de la red', lead: 'Cuatro pings no alcanzan para conocer una conexión. Mira noventa seguidos y aprende a reconocer cada problema por su forma.' },
  ],
  201: [
    { slug: 'la-carrera-de-los-bits', title: 'La carrera de los bits', lead: 'Dos enlaces envían lo mismo, y uno termina antes. Pero ningún bit fue más rápido que otro.' },
    { slug: 'el-par-que-se-turna', title: 'El par que se turna', lead: 'Dos hilos al lado de un cable eléctrico. Trénzalos y mira cómo desaparece el ruido que los dos recibieron.' },
  ],
  202: [
    { slug: 'el-choque-en-el-cable', title: 'El choque en el cable', lead: 'Dos señales salen de las puntas de un cable y se encuentran. Mira si la noticia vuelve antes de que sea tarde.' },
    { slug: 'el-anillo-y-su-turno', title: 'El anillo y su turno', lead: 'Las mismas estaciones, con token o compitiendo. Sube la carga y mira dónde se acumulan las tramas.' },
  ],
  203: [
    { slug: 'el-arbol-de-los-prefijos', title: 'El árbol de los prefijos', lead: 'Cada bit del destino es una esquina. Baja por el árbol y mira cómo gana la ruta más específica.' },
    { slug: 'el-corte-y-el-desvio', title: 'El corte y el desvío', lead: 'Dos caminos, un enlace que falla y un contador de paquetes perdidos. Compara rutas estáticas con OSPF.' },
  ],
  204: [
    { slug: 'el-timbre-justo', title: 'El timbre justo', lead: 'Cuarenta equipos y una pregunta. Compara a cuántos interrumpe ARP y a cuántos el nodo solicitado de IPv6.' },
    { slug: 'una-direccion-muchos-lugares', title: 'Una dirección, muchos lugares', lead: 'Tres servidores con la misma dirección. Apaga uno y mira cómo la red encuentra al siguiente.' },
  ],
  205: [
    { slug: 'el-paquete-que-espera', title: 'El paquete que espera', lead: 'Una MAC que falta detiene un paquete. Sigue la pregunta, la respuesta y la salida, dentro y fuera de la red.' },
    { slug: 'cuando-el-router-se-apaga', title: 'Cuando el router se apaga', lead: 'Dos routers y ningún aviso. Apaga uno y mide cuánto tarda PC1 en descubrirlo y cambiar.' },
  ],
  206: [
    { slug: 'cruzar-varios-switches', title: 'Cruzar varios switches', lead: 'La misma trama, tres métodos de reenvío y hasta cinco switches. Mira dónde se acumula la espera.' },
    { slug: 'del-boton-al-primer-comando', title: 'Del botón al primer comando', lead: 'El arranque de un router en tres dimensiones. Corta la luz y mira qué se pierde.' },
  ],
  207: [
    { slug: 'buscar-por-mitades', title: 'Buscar por mitades', lead: 'Dieciséis tramos y una falla escondida. Tres maneras de buscarla, al mismo tiempo.' },
    { slug: 'la-respuesta-tambien-viaja', title: 'La respuesta también viaja', lead: 'Un ping usa dos caminos. Corta uno, mira qué ve cada extremo y descubre por qué se confunden.' },
  ],
};

export const VISUAL: Record<number, Lesson[]> = Object.fromEntries(Object.entries(PAGES).map(([n, l]) => [n, l.map(p => ({ ...p, kind: 'visual' as const }))]));
