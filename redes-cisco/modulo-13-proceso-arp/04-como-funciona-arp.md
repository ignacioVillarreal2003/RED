# 13.2.4 y 13.2.5 Cómo funciona ARP

[← Anterior: Difusión Ethernet](03-difusion-ethernet.md) · [Índice del módulo](README.md)

> **Secciones del curso:** 13.2.4 y 13.2.5
> **Objetivo:** describir cómo un host averigua una dirección MAC.

El **protocolo de resolución de direcciones (ARP)** se usa cuando se conoce la dirección IPv4 de un equipo de la red local, pero no su dirección MAC.

Antes de preguntar, el host busca en su **tabla ARP**. Si la dirección no está:

1. Envía una **solicitud ARP** en una trama de difusión. Contiene la dirección IPv4 que busca.
2. Todos los hosts la reciben y la comparan con la suya. Solo el que coincide envía una **respuesta ARP** con su dirección MAC.
3. El host emisor guarda la pareja de direcciones en su tabla ARP.

Después puede enviar tramas directamente, sin volver a preguntar. Todos los hosts de la red local IPv4 deben estar en el mismo dominio de difusión.

| Ejemplo | Quién pregunta | Dirección buscada | Quién responde |
|---|---|---|---|
| Video 13.2.4 | PC 1 | 192.168.1.9 | El servidor FTP |
| Animación 13.2.5 | H1 | 192.168.1.7 | H4 |

> **Nota de precisión.** «Sin volver a preguntar» vale mientras la entrada siga en la tabla. Las entradas dinámicas se borran o se verifican después de un tiempo.

> **Complemento.** La respuesta es de unidifusión: va solo a quien preguntó. ARP no comprueba quién responde, y eso permite la suplantación de ARP.

## Repaso rápido

- Mirar la tabla, preguntar a todos, guardar la respuesta.

---

[← Anterior: Difusión Ethernet](03-difusion-ethernet.md) · [Glosario del módulo](../referencias/glosario-modulo-13.md)
