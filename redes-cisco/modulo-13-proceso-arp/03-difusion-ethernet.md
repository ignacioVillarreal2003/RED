# 13.2.1 a 13.2.3 Difusión Ethernet

[← Anterior: Destino en una red remota](02-destino-en-red-remota.md) · [Índice del módulo](README.md) · [Siguiente: Cómo funciona ARP →](04-como-funciona-arp.md)

> **Secciones del curso:** 13.2.1, 13.2.2 y 13.2.3
> **Objetivo:** explicar por qué conviene contener las difusiones dentro de una red.

En una **difusión Ethernet**, la dirección MAC de destino tiene los 48 bits en 1: FF-FF-FF-FF-FF-FF.

| Equipo | Qué hace con ella |
|---|---|
| Switch | La envía por todos los puertos, excepto por el que entró |
| Host | La acepta y la procesa como si fuera para él |
| Router | La recibe, pero no la reenvía a otras redes |

## Dominios de difusión

Una red local con uno o más switches Ethernet es un **dominio de difusión**. Si tiene demasiados hosts, el tráfico de difusión puede ser excesivo. Para mejorar el rendimiento se divide con routers. En la figura, un router separa tres dominios: Producción, Ventas y Marketing.

## Qué acepta una NIC

Una NIC solo acepta una trama si la MAC de destino es la suya o la de difusión. Pero las aplicaciones usan direcciones IP. En la figura, el host 1 (192.168.1.5) quiere enviar datos a 192.168.1.7 y no sabe qué dispositivo tiene esa dirección. Para eso existe ARP.

> **Nota de precisión.** El video habla de reenviar el «paquete» Ethernet. En la capa 2, la unidad se llama trama.

> **Complemento.** Una NIC también acepta tramas de multidifusión de los grupos a los que pertenece. Y con VLAN, un mismo switch puede tener varios dominios de difusión.

## Repaso rápido

- El switch propaga la difusión y el router la contiene.

---

[← Anterior: Destino en una red remota](02-destino-en-red-remota.md) · [Siguiente: Cómo funciona ARP →](04-como-funciona-arp.md) · [Glosario del módulo](../referencias/glosario-modulo-13.md)
