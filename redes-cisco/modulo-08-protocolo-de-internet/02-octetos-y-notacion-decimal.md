# 8.1.2 Octetos y notación decimal con puntos

[← Anterior: La dirección IPv4](01-direccion-ipv4.md) · [Índice del módulo](README.md) · [Siguiente: La estructura de la dirección →](03-estructura-de-la-direccion.md)

> **Sección del curso:** 8.1.2
> **Objetivo:** reconocer las tres formas de escribir una dirección IPv4.

Una dirección IPv4 tiene **32 bits**. La misma dirección se puede escribir de tres maneras:

| Forma | Ejemplo |
|---|---|
| Binario seguido | `11010001101001011100100000000001` |
| Cuatro octetos | `11010001.10100101.11001000.00000001` |
| Decimal con puntos | `209.165.200.1` |

Un **octeto** es un grupo de 8 bits. En la notación **decimal con puntos**, cada octeto se escribe como un número decimal.

> **Complemento.** Con 8 bits se representan 256 valores, así que cada número va de 0 a 255. Con 32 bits hay 4.294.967.296 direcciones posibles.

## Cómo se convierte un octeto

> **Complemento.** El curso aclara que por ahora no es necesario saberlo.

Las posiciones valen 128, 64, 32, 16, 8, 4, 2 y 1. Se suman las que tienen un 1:

- 11010001 = 128 + 64 + 16 + 1 = 209
- 10100101 = 128 + 32 + 4 + 1 = 165
- 11001000 = 128 + 64 + 8 = 200
- 00000001 = 1

## Repaso rápido

- 32 bits, cuatro octetos, cuatro números de 0 a 255.
- Los puntos solo ayudan a las personas: los equipos usan los 32 bits.

---

[← Anterior: La dirección IPv4](01-direccion-ipv4.md) · [Siguiente: La estructura de la dirección →](03-estructura-de-la-direccion.md) · [Glosario del módulo](../referencias/glosario-modulo-08.md)
