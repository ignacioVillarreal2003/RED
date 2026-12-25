# 13.1.1 Destino en la misma red

[Índice del módulo](README.md) · [Siguiente: Destino en una red remota →](02-destino-en-red-remota.md)

> **Secciones del curso:** 13.0.1 y 13.1.1
> **Objetivo:** comparar las funciones de la dirección MAC y la dirección IP.

Un dispositivo de una LAN Ethernet tiene dos direcciones principales:

| | Dirección física (MAC) | Dirección lógica (IP) |
|---|---|---|
| Capa | 2 | 3 |
| Para qué | Comunicar una NIC con otra de la misma red | Llevar el paquete del origen al destino final |
| Alcance | La red local | La misma red o una remota |

Si el destino está en la misma red, la dirección MAC de destino es la del propio dispositivo de destino.

## Ejemplo del curso

PC1 envía un paquete a PC2. Las direcciones MAC están simplificadas.

| Campo | Valor | De quién es |
|---|---|---|
| MAC de destino | 55-55-55 | PC2 |
| MAC de origen | aa-aa-aa | PC1 |
| IPv4 de origen | 192.168.10.10 | PC1 |
| IPv4 de destino | 192.168.10.11 | PC2 |

## Repaso rápido

- La IP indica el destino final. La MAC indica quién recibe la trama ahora.
- En la misma red, las dos señalan al mismo equipo.

---

[Siguiente: Destino en una red remota →](02-destino-en-red-remota.md) · [Glosario del módulo](../referencias/glosario-modulo-13.md)
