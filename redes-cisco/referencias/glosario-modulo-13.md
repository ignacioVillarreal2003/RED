# Glosario del módulo 13

[← Índice del módulo](../modulo-13-proceso-arp/README.md) · [Módulo 12](glosario-modulo-12.md) · [Módulo 11](glosario-modulo-11.md) · [Módulo 10](glosario-modulo-10.md) · [Módulo 9](glosario-modulo-09.md) · [Módulo 8](glosario-modulo-08.md) · [Módulo 7](glosario-modulo-07.md) · [Módulo 6](glosario-modulo-06.md) · [Módulo 5](glosario-modulo-05.md) · [Módulos 1 a 4](glosario.md)

Los términos marcados con † son complementarios: no los define el material del curso visto hasta ahora.

| Término | Definición | Ver |
|---|---|---|
| **ARP gratuito** (*gratuitous ARP*) † | Mensaje ARP que un equipo envía sin que nadie pregunte, para anunciar su dirección o detectar si está repetida | [Cómo funciona ARP](../modulo-13-proceso-arp/04-como-funciona-arp.md) |
| **Detección de vecinos** (*Neighbor Discovery*, ND) | Proceso de ICMPv6 que cumple en IPv6 la función de ARP | [Destino en una red remota](../modulo-13-proceso-arp/02-destino-en-red-remota.md) |
| **Dirección física** | Otro nombre de la dirección MAC. Identifica una NIC dentro de su red local | [Destino en la misma red](../modulo-13-proceso-arp/01-destino-en-la-misma-red.md) |
| **Dirección MAC aleatoria** † | Dirección MAC inventada por el sistema operativo para que las redes no reconozcan al equipo por la de fábrica | [Destino en la misma red](../modulo-13-proceso-arp/01-destino-en-la-misma-red.md) |
| **Dirección MAC de difusión** | FF-FF-FF-FF-FF-FF. Una trama con ese destino es para todos los equipos de la red local | [Difusión Ethernet](../modulo-13-proceso-arp/03-difusion-ethernet.md) |
| **Inspección dinámica de ARP** (*Dynamic ARP Inspection*) † | Función de algunos switches que descarta mensajes ARP con parejas de direcciones falsas | [Cómo funciona ARP](../modulo-13-proceso-arp/04-como-funciona-arp.md) |
| **Resolución de direcciones** | Averiguar la dirección MAC que corresponde a una dirección IP | [Destino en la misma red](../modulo-13-proceso-arp/01-destino-en-la-misma-red.md) |
| **Respuesta ARP** (*ARP reply*) | Mensaje con el que el dueño de una dirección IPv4 informa su dirección MAC | [Cómo funciona ARP](../modulo-13-proceso-arp/04-como-funciona-arp.md) |
| **Solicitud ARP** (*ARP request*) | Mensaje de difusión que pregunta quién tiene una dirección IPv4 | [Cómo funciona ARP](../modulo-13-proceso-arp/04-como-funciona-arp.md) |
| **Suplantación de ARP** (*ARP spoofing*) † | Ataque en el que un equipo responde con su MAC por una dirección IP que no es suya | [Cómo funciona ARP](../modulo-13-proceso-arp/04-como-funciona-arp.md) |
| **Tabla ARP** | Lista de direcciones IPv4 y las direcciones MAC que les corresponden. También se llama caché ARP | [Cómo funciona ARP](../modulo-13-proceso-arp/04-como-funciona-arp.md) |
