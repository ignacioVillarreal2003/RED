# 5.2.1 La burbuja de un dispositivo

[← Anterior: Protocolos de comunicación](01-protocolos-de-comunicacion.md) · [Índice del módulo](README.md) · [Siguiente: Estándares de comunicación →](03-estandares-de-comunicacion.md)

> **Sección del curso:** 5.2.1 (video)
> **Objetivo:** explicar qué sabe un dispositivo de la red y cómo los protocolos completan lo que le falta.

## Dos maneras de ver la red

Las personas la vemos con **diagramas de topología**, que muestran dispositivos finales (computadoras, servidores) e intermedios (switches, routers) y pueden incluir direcciones MAC, direcciones IP, puerta de enlace y servidor DNS.

Un dispositivo no ve nada de eso. Está en su propia **burbuja** y solo conoce **su propia información de direccionamiento**.

## Quién responde sus preguntas

| Pregunta | Protocolo |
|---|---|
| ¿Cómo me conecto físicamente a la red? | Ethernet y protocolos inalámbricos |
| ¿Cuál es mi dirección IP y a qué red pertenezco? | DHCP e ICMPv6 |
| ¿Adónde envío lo que va a otra red? | A la puerta de enlace, cuya dirección informan DHCP e ICMPv6 |
| ¿Qué dirección IP tiene ese nombre de dominio? | DNS |
| ¿Cómo llega el paquete hasta el destino final? | IP |
| ¿Se recibió todo? ¿Hay que reenviar algo? | TCP |

> **Nota de precisión.** ICMPv6 interviene solo en redes IPv6: el router anuncia la red y la puerta de enlace. En IPv4, el servicio habitual es DHCP.

## Ejemplo: abrir www.example.com

1. El dispositivo pide al servidor DNS la dirección IP de `www.example.com`.
2. IP lleva el paquete desde el origen hasta el servidor web, como una carta.
3. El servidor web responde con la página.
4. TCP comprueba que haya llegado toda la información y reenvía los paquetes que falten.

## Repaso rápido

- La mayoría de las comunicaciones se divide en unidades más pequeñas, los **paquetes**.
- Un dispositivo solo conoce sus propios datos de direccionamiento.
- La red funciona por la combinación de muchos protocolos, cada uno con una tarea.

---

[← Anterior: Protocolos de comunicación](01-protocolos-de-comunicacion.md) · [Siguiente: Estándares de comunicación →](03-estandares-de-comunicacion.md) · [Glosario del módulo](../referencias/glosario-modulo-05.md)
