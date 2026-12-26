/** Alcance del simulador: qué se calcula y qué se simplifica. Se muestra al estudiante tal cual. */
export const DOES = [
  'Cada trama se envía, se copia y se descarta según las tablas de cada equipo. El resultado de un ping no está escrito de antemano.',
  'Ethernet: aprendizaje de MAC, VLAN, troncales 802.1Q, árbol de expansión, seguridad de puerto y tormentas de difusión.',
  'IPv4 e IPv6: máscaras, ARP, vecinos IPv6, SLAAC, TTL, fragmentación y mensajes ICMP de error.',
  'Rutas estáticas, RIP versión 2, OSPF, rutas entre VLAN, listas de acceso y NAT estático, dinámico y con sobrecarga.',
  'DHCP con relay, DNS, HTTP, FTP, Telnet y SSH sobre un TCP con números de secuencia, confirmaciones y reenvíos.',
  'La demora sale del tamaño de la trama, la velocidad del enlace y la longitud del cable. El Wi-Fi depende de la distancia, la clave y el canal.',
];
export const LIMITS = [
  'El árbol de expansión se calcula de una vez y converge al instante. No se intercambian BPDU ni existen los estados de escucha y aprendizaje.',
  'Un hub repite las tramas, pero no hay colisiones. Un dúplex distinto en cada punta pierde una de cada tres tramas.',
  'En Wi-Fi, un canal repetido agrega demora. No se modelan paredes, potencia ni cambio automático de punto de acceso.',
  'OSPF trata todas las áreas como una sola y no elige router designado. RIP funciona solo en versión 2.',
  'TCP usa una ventana fija de 8 segmentos, sin control de congestión.',
  'HTTPS y SSH ocultan su contenido en el inspector, pero no cifran de verdad ni usan certificados. FTP usa una sola conexión.',
  'Las claves «secret» se guardan con un resumen propio, que no coincide con el de un equipo real.',
  'No están incluidos: EIGRP, BGP, VTP, EtherChannel, HSRP, QoS, VPN, DHCPv6, OSPFv3, listas de acceso IPv6 ni correo electrónico. La terminal lo avisa si los intentas usar.',
];
