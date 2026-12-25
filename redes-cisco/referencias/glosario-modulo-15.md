# Glosario del módulo 15

[← Índice del módulo](../modulo-15-tcp-y-udp/README.md) · [Módulo 14](glosario-modulo-14.md) · [Módulo 13](glosario-modulo-13.md) · [Módulo 12](glosario-modulo-12.md) · [Módulo 11](glosario-modulo-11.md) · [Módulo 10](glosario-modulo-10.md) · [Módulo 9](glosario-modulo-09.md) · [Módulo 8](glosario-modulo-08.md) · [Módulo 7](glosario-modulo-07.md) · [Módulo 6](glosario-modulo-06.md) · [Módulo 5](glosario-modulo-05.md) · [Módulos 1 a 4](glosario.md)

Los términos marcados con † son complementarios: no los define el material del curso visto hasta ahora.

| Término | Definición | Ver |
|---|---|---|
| **Apertura de tres pasos** (*three-way handshake*) † | Los tres mensajes con los que TCP abre una conexión: SYN, SYN-ACK y ACK | [Cómo trabaja TCP](../modulo-15-tcp-y-udp/02-como-trabaja-tcp.md) |
| **Búfer** | Memoria donde se guardan datos por un momento, hasta que se los pueda usar | [Números de puerto](../modulo-15-tcp-y-udp/03-numeros-de-puerto.md) |
| **Control de congestión** † | Mecanismo con el que TCP reduce lo que envía cuando detecta pérdidas | [Cómo trabaja TCP](../modulo-15-tcp-y-udp/02-como-trabaja-tcp.md) |
| **Datagrama** † | Unidad de datos de UDP | [TCP y UDP](../modulo-15-tcp-y-udp/01-tcp-y-udp.md) |
| **Mejor esfuerzo** (*best effort*) | Entrega sin garantía: se intenta, pero no se confirma ni se repite | [TCP y UDP](../modulo-15-tcp-y-udp/01-tcp-y-udp.md) |
| **netstat** | Comando que muestra las conexiones de red de un equipo | [Sockets y netstat](../modulo-15-tcp-y-udp/04-sockets-y-netstat.md) |
| **Número de secuencia** | Número que indica la posición de los datos de un segmento TCP dentro del envío | [Cómo trabaja TCP](../modulo-15-tcp-y-udp/02-como-trabaja-tcp.md) |
| **Par de sockets** | El socket del cliente y el del servidor. Identifican una conexión | [Sockets y netstat](../modulo-15-tcp-y-udp/04-sockets-y-netstat.md) |
| **Puerto** | Número que identifica un servicio o un programa dentro de un equipo | [Números de puerto](../modulo-15-tcp-y-udp/03-numeros-de-puerto.md) |
| **Puerto conocido** | Puerto del 1 al 1023, asociado a un servicio común | [Números de puerto](../modulo-15-tcp-y-udp/03-numeros-de-puerto.md) |
| **Puerto privado** (puerto dinámico) | Puerto del 49152 al 65535. Suele usarse como origen | [Números de puerto](../modulo-15-tcp-y-udp/03-numeros-de-puerto.md) |
| **Puerto registrado** | Puerto del 1024 al 49151, que las organizaciones registran para sus aplicaciones | [Números de puerto](../modulo-15-tcp-y-udp/03-numeros-de-puerto.md) |
| **QUIC** † | Protocolo que funciona sobre UDP y se ocupa de las pérdidas y del cifrado. Lo usa HTTP/3 | [TCP y UDP](../modulo-15-tcp-y-udp/01-tcp-y-udp.md) |
| **Retransmisión** | Nuevo envío de datos que se perdieron | [TCP y UDP](../modulo-15-tcp-y-udp/01-tcp-y-udp.md) |
| **Socket** | Combinación de una dirección IP y un número de puerto | [Sockets y netstat](../modulo-15-tcp-y-udp/04-sockets-y-netstat.md) |
| **Ventana** | Cantidad de datos que TCP puede enviar antes de recibir un acuse de recibo | [Cómo trabaja TCP](../modulo-15-tcp-y-udp/02-como-trabaja-tcp.md) |
| **VoIP** | Voice over IP. Llamadas de voz por una red IP | [TCP y UDP](../modulo-15-tcp-y-udp/01-tcp-y-udp.md) |
