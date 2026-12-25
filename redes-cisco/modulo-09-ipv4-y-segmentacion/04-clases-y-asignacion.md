# 9.2.5 y 9.2.6 Clases y asignación de direcciones

[← Anterior: Direcciones de uso especial](03-direcciones-de-uso-especial.md) · [Índice del módulo](README.md) · [Siguiente: Dominios de difusión →](05-dominios-de-difusion.md)

> **Secciones del curso:** 9.2.5 y 9.2.6
> **Objetivo:** explicar cómo se asignaban las direcciones antes y cómo se asignan ahora.

## Direccionamiento con clase

En 1981 las direcciones se asignaban por clases (RFC 790):

| Clase | Rango | Prefijo | Redes | Hosts por red | Parte del total |
|---|---|---|---|---|---|
| A | 0.0.0.0/8 a 127.0.0.0/8 | /8 | 128 | 16.777.214 | 50 % |
| B | 128.0.0.0/16 a 191.255.0.0/16 | /16 | 16.384 | 65.534 | 25 % |
| C | 192.0.0.0/24 a 223.255.255.0/24 | /24 | 2.097.152 | 254 | 12,5 % |
| D y E | 224.0.0.0 en adelante | | | | 12,5 % |

La clase D es de multidifusión y la E, experimental.

Las clases A y B tenían demasiados hosts por red y la C, muy pocos. Por eso muchas direcciones quedaban sin usar.

> **Nota de precisión.** El curso dice que la clase A representaba el 50 % de las *redes*. El gráfico muestra que era el 50 % de las *direcciones*: eran solo 128 redes, y dos de ellas (0 y 127) estaban reservadas. Además, la clase D termina en 239.255.255.255.

## Direccionamiento sin clase

A mediados de la década de 1990 se reemplazaron las clases. Hoy las direcciones públicas se asignan según la cantidad que se puede justificar.

## Quién asigna las direcciones

1. La **IANA** administra las direcciones IPv4 e IPv6 y entrega bloques a los RIR.
2. Los **RIR** (registros regionales de Internet) las asignan a los ISP.
3. Los **ISP** entregan bloques a organizaciones y a ISP más pequeños.

Una organización también puede pedirlas directamente a un RIR, según sus políticas.

| RIR | Región |
|---|---|
| AfriNIC | África |
| APNIC | Asia y el Pacífico |
| ARIN | América del Norte |
| LACNIC | América Latina y algunas islas del Caribe |
| RIPE NCC | Europa, Medio Oriente y Asia Central |

## Repaso rápido

- Las clases usaban prefijos fijos: /8, /16 y /24.
- Hoy se asigna sin clases, según la necesidad.
- IANA, RIR, ISP, organización.

---

[← Anterior: Direcciones de uso especial](03-direcciones-de-uso-especial.md) · [Siguiente: Dominios de difusión →](05-dominios-de-difusion.md) · [Glosario del módulo](../referencias/glosario-modulo-09.md)
