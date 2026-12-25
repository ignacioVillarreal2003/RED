# Módulo 7: La capa de acceso

[← Módulo 6](../modulo-06-medios-de-red/README.md) · [Índice del curso](../README.md) · [Glosario del módulo](../referencias/glosario-modulo-07.md)

> **Objetivo del módulo:** explicar cómo se produce la comunicación en las redes Ethernet.

## Por qué importa

La computadora de escritorio de Kishori usa un cable de par trenzado, y casi todos sus demás dispositivos son inalámbricos. Le pregunta a su amiga Rina, de soporte técnico, si se comunican de manera distinta. Rina lo compara con enviar paquetes a diferentes países: el contenido puede ser el mismo, pero el formato de la dirección y el embalaje pueden ser muy diferentes.

## Contenido

| Documento | Secciones | Qué se aprende |
|---|---|---|
| [1. Encapsulación](01-encapsulacion.md) | 7.1.2 | La carta y el sobre, tramas y paquete IPv6 |
| [2. La trama de Ethernet](02-trama-de-ethernet.md) | 7.1.1 | Los campos de una trama y la dirección MAC |
| [3. Switches Ethernet](03-switches-ethernet.md) | 7.2.1 | Cómo un switch decide por dónde enviar |
| [4. Tablas de direcciones MAC](04-tablas-de-direcciones-mac.md) | 7.2.2 | Cómo un switch construye su tabla |

## Autoevaluación

> **Complemento.** Estas preguntas no son del curso. Se basan en el contenido del módulo.

**1. ¿Qué es el desencapsulamiento?**

<details><summary>Ver respuesta</summary>

El proceso inverso al encapsulamiento: el destinatario quita la carta del sobre.

</details>

**2. ¿Para qué sirve el campo FCS?**

<details><summary>Ver respuesta</summary>

Para que el receptor compruebe si hubo errores durante la transmisión.

</details>

**3. ¿Qué dirección mira un switch para aprender y cuál para reenviar?**

<details><summary>Ver respuesta</summary>

Aprende con la MAC de origen y reenvía según la MAC de destino.

</details>

**4. ¿Qué hace un switch si no conoce la MAC de destino?**

<details><summary>Ver respuesta</summary>

Envía la trama por todos los puertos, excepto por el que entró. Es una unidifusión desconocida.

</details>

## Material no incluido

- Las figuras llegaron solo como texto y los videos como transcripción.
- El material recibido termina en la sección 7.2.2. Si el módulo tiene más temas, un resumen o un cuestionario final, falta agregarlos.
- Los campos del paquete IPv6 se analizan en detalle en otro módulo del curso.
