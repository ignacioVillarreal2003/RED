# 13.1.2 Destino en una red remota

[← Anterior: Destino en la misma red](01-destino-en-la-misma-red.md) · [Índice del módulo](README.md) · [Siguiente: Difusión Ethernet →](03-difusion-ethernet.md)

> **Sección del curso:** 13.1.2
> **Objetivo:** identificar las direcciones de cada trama a lo largo de una ruta.

Si la IP de destino, IPv4 o IPv6, está en una red remota, la MAC de destino es la de la **puerta de enlace predeterminada**, es decir, la interfaz del router.

## La red del ejemplo

| Interfaz | Dirección IPv4 | MAC simplificada |
|---|---|---|
| PC1 | 192.168.10.10 | aa-aa-aa |
| R1 G0/0/0 | 192.168.10.1 | bb-bb-bb |
| R1 G0/0/1 | 209.165.200.225 | cc-cc-cc |
| R2 G0/0/1 | 209.165.200.226 | dd-dd-dd |
| R2 G0/0/0 | 10.1.1.1 | ee-ee-ee |
| PC2 | 10.1.1.10 | 55-55-55 |

## Tramo por tramo

| Tramo | MAC de destino | MAC de origen | IPv4 de origen | IPv4 de destino |
|---|---|---|---|---|
| PC1 → R1 | bb-bb-bb | aa-aa-aa | 192.168.10.10 | 10.1.1.10 |
| R1 → R2 | dd-dd-dd | cc-cc-cc | 192.168.10.10 | 10.1.1.10 |
| R2 → PC2 | 55-55-55 | ee-ee-ee | 192.168.10.10 | 10.1.1.10 |

En cada router:

1. Desencapsula la trama que recibe.
2. Con la IP de destino determina el siguiente salto.
3. Encapsula el paquete en una trama nueva para la interfaz de salida.

Si el siguiente salto es el destino final, la MAC de destino es la de su NIC.

Para asociar cada IP con una MAC, IPv4 usa **ARP** e IPv6 usa la **detección de vecinos (ND)** de ICMPv6.

> **Nota de precisión.** La descripción de la figura dice que PC2 tiene la dirección 10.10.10.10. Los paquetes van a 10.1.1.10, que es la que corresponde a la red 10.1.1.0/24. El texto también dice que el router «desencapsula» el paquete en una nueva trama: lo encapsula.

## Repaso rápido

- Las MAC cambian en cada tramo. Las IP se mantienen.

---

[← Anterior: Destino en la misma red](01-destino-en-la-misma-red.md) · [Siguiente: Difusión Ethernet →](03-difusion-ethernet.md) · [Glosario del módulo](../referencias/glosario-modulo-13.md)
