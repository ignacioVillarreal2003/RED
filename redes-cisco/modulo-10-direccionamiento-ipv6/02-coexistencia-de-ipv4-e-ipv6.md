# 10.1.2 Coexistencia de IPv4 e IPv6

[← Anterior: La necesidad de IPv6](01-necesidad-de-ipv6.md) · [Índice del módulo](README.md) · [Siguiente: Hexadecimal y hextetos →](03-hexadecimal-y-hextetos.md)

> **Sección del curso:** 10.1.2
> **Objetivo:** comparar las tres técnicas de migración.

No hay una fecha para pasar a IPv6. Las dos versiones van a coexistir y la transición llevará años.

| Técnica | Cómo funciona | Qué necesita |
|---|---|---|
| **Doble pila** | Los dispositivos ejecutan IPv4 e IPv6 a la vez | Una conexión IPv6 con el ISP (IPv6 nativo) |
| **Tunelización** | Un paquete IPv6 viaja dentro de un paquete IPv4 | Un router de doble pila en cada extremo |
| **Traducción** (NAT64) | Un paquete IPv6 se convierte en uno IPv4, y al revés | Un router NAT64 entre las dos redes |

La tunelización y la traducción son para la transición y solo deben usarse cuando sea necesario. El objetivo es la comunicación **IPv6 nativa** de origen a destino.

## Repaso rápido

- Doble pila: los dos idiomas.
- Túnel: un sobre dentro de otro.
- NAT64: un intérprete.

---

[← Anterior: La necesidad de IPv6](01-necesidad-de-ipv6.md) · [Siguiente: Hexadecimal y hextetos →](03-hexadecimal-y-hextetos.md) · [Glosario del módulo](../referencias/glosario-modulo-10.md)
