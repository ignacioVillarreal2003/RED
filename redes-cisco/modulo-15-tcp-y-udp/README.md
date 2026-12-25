# Módulo 15: TCP y UDP

[← Módulo 14](../modulo-14-enrutamiento-entre-redes/README.md) · [Índice del curso](../README.md) · [Glosario del módulo](../referencias/glosario-modulo-15.md)

> **Objetivo del módulo:** explicar cómo acceden los clientes a los servicios de Internet.

## Por qué importa

Durante una videoconferencia, Kishori nota que se pierden algunas palabras, aunque su computadora está conectada. Madhav, de TI, le explica que las videollamadas usan UDP, un protocolo de entrega de «mejor esfuerzo» que no espera acuses de recibo.

## Contenido

| Documento | Secciones | Qué se aprende |
|---|---|---|
| [1. TCP y UDP](01-tcp-y-udp.md) | 15.0.1 y 15.1.1 | Cuándo conviene cada protocolo |
| [2. Cómo trabaja TCP](02-como-trabaja-tcp.md) | 15.1.1 | Secuencia, acuse de recibo y ventana |
| [3. Números de puerto](03-numeros-de-puerto.md) | 15.2.1 y 15.2.2 | Cómo se identifica cada servicio |
| [4. Sockets y netstat](04-sockets-y-netstat.md) | 15.2.3 y 15.2.4 | Cómo se distinguen y se revisan las conexiones |

## Autoevaluación

> **Complemento.** Estas preguntas no son del curso. Se basan en el contenido del módulo.

**1. ¿Por qué una llamada prefiere UDP, si puede perder datos?**

<details><summary>Ver respuesta</summary>

Porque esperar un dato repetido interrumpiría más la conversación que perderlo.

</details>

**2. ¿Para qué sirven los números de secuencia de TCP?**

<details><summary>Ver respuesta</summary>

Para reordenar los segmentos, saber cuáles faltan y confirmar los que llegaron.

</details>

**3. Un navegador usa el puerto de origen 5305 para pedir una página al puerto 80. ¿Qué puertos lleva la respuesta?**

<details><summary>Ver respuesta</summary>

Origen 80 y destino 5305.

</details>

**4. ¿Qué es un socket?**

<details><summary>Ver respuesta</summary>

La combinación de una dirección IP y un número de puerto, por ejemplo 192.168.1.7:80.

</details>

## Material no incluido

- Las figuras llegaron solo como texto y los videos, como transcripción.
- El material termina en la sección 15.2.4. Si el módulo tiene una práctica, un resumen o un cuestionario final, falta agregarlos.
