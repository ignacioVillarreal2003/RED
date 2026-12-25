# 12.1.2 Routers como puertas de enlace

[← Anterior: La puerta de enlace predeterminada](01-puerta-de-enlace-predeterminada.md) · [Índice del módulo](README.md) · [Siguiente: El límite entre redes →](03-limite-entre-redes.md)

> **Sección del curso:** 12.1.2
> **Objetivo:** identificar la dirección que cada host usa como puerta de enlace.

- Cada interfaz de un router está conectada a una red separada.
- La dirección IPv4 de la interfaz identifica la red conectada directamente a ella.
- Cada host debe conocer la dirección de la interfaz conectada a **su** red. Esa es su puerta de enlace predeterminada.
- Se puede configurar de forma estática o recibir por DHCP.

Los routers inalámbricos suelen venir configurados como servidores DHCP. Entregan su propia dirección interna como puerta de enlace, junto con la dirección IPv4 y la máscara de cada cliente.

## La figura del curso

| Equipo | Dirección | Máscara | Puerta de enlace |
|---|---|---|---|
| Router inalámbrico (servidor DHCP) | 192.168.1.1 | 255.255.255.0 | |
| Host de la red local (cliente DHCP) | 192.168.1.101 | 255.255.255.0 | 192.168.1.1 |

> **Nota de precisión.** Los puertos LAN de un router doméstico no son redes separadas: forman un switch incorporado y comparten una sola interfaz. Las interfaces distintas son la de la LAN y la de Internet.

> **Complemento.** En cada salto, el router quita la trama y arma otra, con direcciones MAC nuevas. Las direcciones IP no cambian, salvo que haya NAT.

## Repaso rápido

- Una interfaz, una red, una puerta de enlace.

---

[← Anterior: La puerta de enlace predeterminada](01-puerta-de-enlace-predeterminada.md) · [Siguiente: El límite entre redes →](03-limite-entre-redes.md) · [Glosario del módulo](../referencias/glosario-modulo-12.md)
