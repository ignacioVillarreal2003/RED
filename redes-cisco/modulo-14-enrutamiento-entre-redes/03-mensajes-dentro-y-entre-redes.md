# 14.2.1, 14.2.2, 14.2.3 y 14.2.5 Mensajes dentro y entre redes

[← Anterior: La necesidad del enrutamiento](02-necesidad-del-enrutamiento.md) · [Índice del módulo](README.md) · [Siguiente: La tabla de enrutamiento →](04-tabla-de-enrutamiento.md)

> **Secciones del curso:** 14.2.1, 14.2.2, 14.2.3 y 14.2.5
> **Objetivo:** seguir un paquete desde el origen hasta el destino.

## La red de los videos

| Equipo | Dirección IPv4 | MAC abreviada |
|---|---|---|
| H1 | 192.168.1.10 | AA-AA |
| H2 | 192.168.1.20 | BB-BB |
| Router, lado de H1 | 192.168.1.1 | 11-11 |
| Router, FastEthernet 0/2 | red 192.168.2.0 | 22-22 |
| H3 | 192.168.2.50 | CC-CC |

## Dentro de la misma red: de H1 a H2

1. H1 aplica su máscara y ve que H2 está en su red.
2. Busca en su tabla ARP la MAC de 192.168.1.20. Si no está, la pregunta con ARP.
3. Envía la trama directamente: origen AA-AA, destino BB-BB. No usa la puerta de enlace.

## Entre redes: de H1 a H3

| Tramo | MAC de origen | MAC de destino | IP de origen | IP de destino |
|---|---|---|---|---|
| H1 → router | AA-AA | 11-11 | 192.168.1.10 | 192.168.2.50 |
| Router → H3 | 22-22 | CC-CC | 192.168.1.10 | 192.168.2.50 |

El router acepta la trama porque está dirigida a su MAC, quita el encabezado Ethernet, busca 192.168.2.0 en su tabla de enrutamiento y reenvía por FastEthernet 0/2. También consulta su propia caché ARP para obtener la MAC de H3.

H1 no sabe en qué red está H3. Solo sabe que no está en la suya.

## Difusiones

Un paquete a 255.255.255.255 llega a todos los dispositivos de la red, incluido el router, que no lo reenvía.

## La puerta de enlace predeterminada

Es la dirección de la interfaz del router conectada a la red del host. Si falta o es errónea, no se entregan los mensajes a redes remotas.

| PC | Dirección IPv4 | Máscara | Puerta de enlace |
|---|---|---|---|
| H1 | 192.168.1.1 | 255.255.255.0 | 192.168.1.254 |
| H2 | 192.168.1.2 | 255.255.255.0 | 192.168.1.254 |
| H3 | 192.168.1.3 | 255.255.255.0 | 192.168.1.254 |

> **Nota de precisión.** Esta tabla es de otra figura del curso. Aquí 192.168.1.1 es un host y el router usa la última dirección, 192.168.1.254. En los videos, 192.168.1.1 es el router.

## Repaso rápido

- Misma red: directo. Otra red: a la puerta de enlace.

---

[← Anterior: La necesidad del enrutamiento](02-necesidad-del-enrutamiento.md) · [Siguiente: La tabla de enrutamiento →](04-tabla-de-enrutamiento.md) · [Glosario del módulo](../referencias/glosario-modulo-14.md)
