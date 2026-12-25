# Módulo 10: Formatos y reglas de direccionamiento IPv6

[← Módulo 9](../modulo-09-ipv4-y-segmentacion/README.md) · [Índice del curso](../README.md) · [Glosario del módulo](../referencias/glosario-modulo-10.md)

> **Objetivo del módulo:** explicar las características del direccionamiento IPv6.

## Por qué importa

Kishori le cuenta a Rina todo lo que aprendió sobre las direcciones IPv4. Rina la felicita y le pregunta si oyó hablar de IPv6. Kishori no tiene idea de qué es.

## Contenido

| Documento | Secciones | Qué se aprende |
|---|---|---|
| [1. La necesidad de IPv6](01-necesidad-de-ipv6.md) | 10.1.1 | Por qué IPv4 no alcanza |
| [2. Coexistencia de IPv4 e IPv6](02-coexistencia-de-ipv4-e-ipv6.md) | 10.1.2 | Doble pila, tunelización y traducción |
| [3. Hexadecimal y hextetos](03-hexadecimal-y-hextetos.md) | 10.2.1 y 10.2.2 | Cómo se escribe una dirección IPv6 |
| [4. Reglas para acortar direcciones](04-reglas-para-acortar.md) | 10.2.3 a 10.2.5 | Ceros iniciales y dos puntos dobles |

## Autoevaluación

> **Complemento.** Estas preguntas no son del curso. Se basan en el contenido del módulo.

**1. ¿Cuántos bits tiene una dirección IPv6 y cuántos dígitos hexadecimales?**

<details><summary>Ver respuesta</summary>

128 bits, que se escriben con 32 dígitos hexadecimales en ocho hextetos.

</details>

**2. ¿Qué técnica permite que un equipo solo IPv6 hable con uno solo IPv4?**

<details><summary>Ver respuesta</summary>

La traducción, NAT64.

</details>

**3. Comprime 2001:0db8:0000:0000:ab00:0000:0000:0000.**

<details><summary>Ver respuesta</summary>

2001:db8:0:0:ab00:: porque los dos puntos dobles van en la cadena de ceros más larga.

</details>

**4. ¿Por qué 2001:db8::abcd::1234 es incorrecta?**

<details><summary>Ver respuesta</summary>

Usa los dos puntos dobles dos veces, y no se puede saber cuántos ceros hay en cada lugar.

</details>

## Material no incluido

- Las figuras llegaron solo como texto y el video, como transcripción.
- El material termina en la sección 10.2.5. Si el módulo tiene un resumen o un cuestionario final, falta agregarlos.
