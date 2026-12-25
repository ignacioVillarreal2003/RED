# 10.1.1 La necesidad de IPv6

[Índice del módulo](README.md) · [Siguiente: Coexistencia de IPv4 e IPv6 →](02-coexistencia-de-ipv4-e-ipv6.md)

> **Sección del curso:** 10.1.1
> **Objetivo:** explicar por qué hace falta IPv6.

## IPv4 se quedó corto

- IPv4 tiene un máximo teórico de **4300 millones** de direcciones.
- IPv6 usa **128 bits**, con unos 340 billones de billones de billones de direcciones (340 seguido de 36 ceros).
- El agotamiento de IPv4 fue el factor que motivó la migración.

> **Nota de precisión.** El curso dice "340 undecillones". Es la escala corta del inglés. En español, 340 seguido de 36 ceros son 340 **sextillones**.

## Fechas de agotamiento

| Registro | Fecha |
|---|---|
| APNIC | Abril de 2011 |
| RIPE NCC | Septiembre de 2012 |
| LACNIC | Junio de 2014 |
| ARIN | Julio de 2015 |
| AfriNIC | Prevista para 2020 |

> **Nota de precisión.** La descripción del mapa intercambia las fechas de APNIC y LACNIC. APNIC, de Asia y el Pacífico, fue el primero, en abril de 2011. En ARIN, el último bloque libre se entregó en septiembre de 2015.

## Los límites de NAT

NAT y las direcciones privadas demoraron el agotamiento. Pero NAT es problemático para muchas aplicaciones, agrega latencia y dificulta las comunicaciones entre pares.

## Más que direcciones largas

El IETF aprovechó para corregir limitaciones. Por ejemplo, **ICMPv6** incluye resolución de direcciones y configuración automática, que no están en ICMPv4.

## Quién ya lo usa

- Las redes móviles lideran la transición. Los dos principales operadores de Estados Unidos informan más del 90 % de su tráfico sobre IPv6.
- YouTube, Facebook y Netflix hicieron la transición.
- Microsoft, Facebook y LinkedIn pasan a IPv6 solo internamente.
- En 2018, Comcast informó más del 65 % de despliegue y British Sky Broadcasting, más del 86 %.

El **Internet de las cosas** suma automóviles, dispositivos biomédicos, electrodomésticos y sensores.

## Repaso rápido

- Faltan direcciones, NAT tiene costos y cada vez hay más dispositivos.

---

[Siguiente: Coexistencia de IPv4 e IPv6 →](02-coexistencia-de-ipv4-e-ipv6.md) · [Glosario del módulo](../referencias/glosario-modulo-10.md)
