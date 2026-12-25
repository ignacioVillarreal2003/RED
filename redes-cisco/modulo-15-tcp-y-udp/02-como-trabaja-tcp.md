# 15.1.1 Cómo trabaja TCP

[← Anterior: TCP y UDP](01-tcp-y-udp.md) · [Índice del módulo](README.md) · [Siguiente: Números de puerto →](03-numeros-de-puerto.md)

> **Sección del curso:** 15.1.1
> **Objetivo:** describir el acuse de recibo y la ventana.

## Secuencia y acuse de recibo

Cada segmento TCP lleva un **número de secuencia**, además de los puertos. En el ejemplo del video, el servidor web recibe los segmentos 1, 2 y 3 y responde que espera el 4. Ese acuse de recibo confirma todo lo anterior.

Los números permiten:

- volver a poner los datos en el orden en que se enviaron;
- detectar lo que falta y retransmitirlo.

> **Nota de precisión.** El video numera segmentos para simplificar. TCP numera **bytes**: el acuse indica el próximo byte que espera.

## La ventana

Es la cantidad de datos que se envía antes de esperar un acuse de recibo.

| Conexión | Ventana |
|---|---|
| Muy confiable | Crece, y se confirma con menos frecuencia |
| Poco confiable, como un enlace satelital con pérdidas | Se achica, y se confirma más seguido |

> **Nota de precisión.** Achicar la ventana no evita todas las pérdidas. Sirve para no saturar el camino y para que cada pérdida afecte a menos datos.

> **Complemento.** Antes de enviar datos, los dos extremos abren la conexión con tres mensajes: SYN, SYN-ACK y ACK.

## Repaso rápido

- El acuse dice qué se espera a continuación.
- La ventana se adapta a la calidad de la conexión.

---

[← Anterior: TCP y UDP](01-tcp-y-udp.md) · [Siguiente: Números de puerto →](03-numeros-de-puerto.md) · [Glosario del módulo](../referencias/glosario-modulo-15.md)
