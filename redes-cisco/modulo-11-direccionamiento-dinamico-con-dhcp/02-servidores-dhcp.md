# 11.1.3 Servidores DHCP

[← Anterior: Direcciones estáticas y dinámicas](01-direcciones-estaticas-y-dinamicas.md) · [Índice del módulo](README.md) · [Siguiente: Cómo funciona DHCP →](03-como-funciona-dhcp.md)

> **Sección del curso:** 11.1.3
> **Objetivo:** reconocer qué equipos actúan como servidores DHCP.

Cualquier dispositivo que ejecute el software adecuado puede ser servidor DHCP.

| Lugar | Quién suele ser el servidor |
|---|---|
| Red mediana o grande | Un servidor local dedicado, basado en una PC |
| Casa o empresa pequeña | El router inalámbrico |
| Trabajador móvil, o un equipo conectado directo al proveedor | El servidor del ISP |
| Algunas redes | Un router de uso dedicado, aunque no es muy común |

## Los dos papeles del router doméstico

1. Es **cliente** del ISP, que le asigna una dirección IPv4 pública.
2. Es **servidor** de la red local, donde distribuye direcciones privadas.

> **Complemento.** Algunos proveedores entregan una dirección compartida (CGNAT) en lugar de una pública.

## Repaso rápido

- El router doméstico pide de un lado y reparte del otro.

---

[← Anterior: Direcciones estáticas y dinámicas](01-direcciones-estaticas-y-dinamicas.md) · [Siguiente: Cómo funciona DHCP →](03-como-funciona-dhcp.md) · [Glosario del módulo](../referencias/glosario-modulo-11.md)
