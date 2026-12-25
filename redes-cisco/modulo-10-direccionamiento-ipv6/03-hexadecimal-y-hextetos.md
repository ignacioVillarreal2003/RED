# 10.2.1 y 10.2.2 Hexadecimal y hextetos

[← Anterior: Coexistencia de IPv4 e IPv6](02-coexistencia-de-ipv4-e-ipv6.md) · [Índice del módulo](README.md) · [Siguiente: Reglas para acortar →](04-reglas-para-acortar.md)

> **Secciones del curso:** 10.2.1 y 10.2.2
> **Objetivo:** reconocer el formato de una dirección IPv6.

## Hexadecimal

Es un sistema de base 16: `0 1 2 3 4 5 6 7 8 9 A B C D E F`. Cada dígito representa **cuatro bits**.

## Formato

| | |
|---|---|
| Longitud | 128 bits |
| Dígitos hexadecimales | 32 |
| Grupos | 8, separados por dos puntos |
| Bits por grupo | 16 |
| Mayúsculas y minúsculas | Da lo mismo |

Cada grupo de cuatro dígitos se llama **hexteto**. Es un término no oficial.

El **formato preferido** es el que usa los 32 dígitos: x:x:x:x:x:x:x:x. El nombre no significa que sea la mejor forma de escribirla.

## Ejemplos del curso

```text
2001:0db8:0000:1111:0000:0000:0000:0200
2001:0db8:0000:00a3:abcd:0000:0000:1234
2001:0db8:000a:0001:c012:9aff:fe9a:19ac
2001:0db8:aaaa:0001:0000:0000:0000:0000
fe80:0000:0000:0000:0123:4567:89ab:cdef
fe80:0000:0000:0000:0000:0000:0000:0001
fe80:0000:0000:0000:c012:9aff:fe9a:19ac
0000:0000:0000:0000:0000:0000:0000:0001
```

> **Nota de precisión.** La lista del curso repite dos direcciones. Aquí aparecen una sola vez. Los espacios que usa el curso alrededor de los dos puntos son solo para facilitar la lectura.

## Repaso rápido

- 128 bits, 32 dígitos, 8 hextetos.

---

[← Anterior: Coexistencia de IPv4 e IPv6](02-coexistencia-de-ipv4-e-ipv6.md) · [Siguiente: Reglas para acortar →](04-reglas-para-acortar.md) · [Glosario del módulo](../referencias/glosario-modulo-10.md)
