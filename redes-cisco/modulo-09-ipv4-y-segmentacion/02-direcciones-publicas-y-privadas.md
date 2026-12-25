# 9.2.1 y 9.2.2 Direcciones públicas y privadas

[← Anterior: Unidifusión, difusión y multidifusión](01-unidifusion-difusion-y-multidifusion.md) · [Índice del módulo](README.md) · [Siguiente: Direcciones de uso especial →](03-direcciones-de-uso-especial.md)

> **Secciones del curso:** 9.2.1 y 9.2.2
> **Objetivo:** distinguir las direcciones públicas de las privadas y explicar para qué sirve NAT.

## Dos tipos

- **Públicas:** se enrutan globalmente entre los routers de los ISP. Deben ser únicas.
- **Privadas:** las usan las organizaciones para sus hosts internos. No son exclusivas: cualquier red interna puede usarlas.

Las privadas se introdujeron a mediados de la década de 1990, ante el agotamiento de direcciones IPv4. La solución a largo plazo es IPv6.

| Bloque (RFC 1918) | Rango |
|---|---|
| 10.0.0.0/8 | 10.0.0.0 a 10.255.255.255 |
| 172.16.0.0/12 | 172.16.0.0 a 172.31.255.255 |
| 192.168.0.0/16 | 192.168.0.0 a 192.168.255.255 |

## Salir a Internet: NAT

Las direcciones privadas no son enrutables globalmente. Un paquete con origen privado debe **filtrarse** (descartarse) o **traducirse** a una dirección pública antes de llegar a Internet.

La **traducción de direcciones de red (NAT)** hace ese cambio. Generalmente ocurre en el router que conecta la red interna con la del ISP.

La figura muestra tres redes de clientes: 10.0.0.0/8, 172.16.0.0/16 y 192.168.0.0/24. Cada una se conecta a un ISP distinto.

> **Nota de precisión.** En la figura, los routers rotulados como ISP hacen la traducción. En una casa u oficina suele hacerla el router propio.

## Repaso rápido

- Las privadas se repiten; las públicas son únicas.
- NAT traduce entre unas y otras.

---

[← Anterior: Unidifusión, difusión y multidifusión](01-unidifusion-difusion-y-multidifusion.md) · [Siguiente: Direcciones de uso especial →](03-direcciones-de-uso-especial.md) · [Glosario del módulo](../referencias/glosario-modulo-09.md)
