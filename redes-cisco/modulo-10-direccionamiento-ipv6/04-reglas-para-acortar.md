# 10.2.3 a 10.2.5 Reglas para acortar direcciones

[← Anterior: Hexadecimal y hextetos](03-hexadecimal-y-hextetos.md) · [Índice del módulo](README.md)

> **Secciones del curso:** 10.2.3 a 10.2.5
> **Objetivo:** abreviar una dirección IPv6 sin cambiar su valor.

## Regla 1: omitir los ceros iniciales

| Hexteto | Abreviado |
|---|---|
| 01ab | 1ab |
| 09f0 | 9f0 |
| 0a00 | a00 |
| 00ab | ab |

Solo vale para los ceros de la **izquierda**. Si también se quitaran los del final, "abc" podría ser 0abc o abc0.

## Regla 2: dos puntos dobles

`::` reemplaza **una única cadena contigua** de uno o más hextetos en cero.

- Se usa **una sola vez** por dirección.
- Si hay varias cadenas, va en la más larga.
- Si son iguales, va en la primera.

## Ejemplos

| Formato preferido | Sin ceros iniciales | Comprimido |
|---|---|---|
| 2001:0db8:0000:1111:0000:0000:0000:0200 | 2001:db8:0:1111:0:0:0:200 | 2001:db8:0:1111::200 |
| 2001:0db8:0000:0000:ab00:0000:0000:0000 | 2001:db8:0:0:ab00:0:0:0 | 2001:db8:0:0:ab00:: |
| 2001:0db8:aaaa:0001:0000:0000:0000:0000 | 2001:db8:aaaa:1:0:0:0:0 | 2001:db8:aaaa:1:: |
| fe80:0000:0000:0000:0123:4567:89ab:cdef | fe80:0:0:0:123:4567:89ab:cdef | fe80::123:4567:89ab:cdef |
| fe80:0000:0000:0000:0000:0000:0000:0001 | fe80:0:0:0:0:0:0:1 | fe80::1 |
| 0000:0000:0000:0000:0000:0000:0000:0001 | 0:0:0:0:0:0:0:1 | ::1 |
| 0000:0000:0000:0000:0000:0000:0000:0000 | 0:0:0:0:0:0:0:0 | :: |

## El error más común

`2001:db8::abcd::1234` es incorrecta: faltan cuatro hextetos y no se sabe cómo repartirlos.

```text
2001:db8:0:abcd:0:0:0:1234
2001:db8:0:0:abcd:0:0:1234
2001:db8:0:0:0:abcd:0:1234
```

> **Nota de precisión.** El curso muestra cuatro expansiones, pero son dos direcciones escritas de dos maneras cada una. Las posibilidades reales son las tres de arriba. Además, en la transcripción del video se lee "hextetos sin cero" donde debe decir "todos en cero".

> **Complemento.** La recomendación RFC 5952 pide escribir en minúsculas y no usar `::` para un solo hexteto.

## Repaso rápido

- Fuera los ceros de la izquierda, nunca los de la derecha.
- `::` una sola vez.

---

[← Anterior: Hexadecimal y hextetos](03-hexadecimal-y-hextetos.md) · [Glosario del módulo](../referencias/glosario-modulo-10.md)
