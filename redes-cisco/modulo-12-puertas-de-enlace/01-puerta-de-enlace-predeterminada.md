# 12.1.1 La puerta de enlace predeterminada

[Índice del módulo](README.md) · [Siguiente: Routers como puertas de enlace →](02-routers-como-puertas-de-enlace.md)

> **Sección del curso:** 12.1.1
> **Objetivo:** explicar cómo sale el tráfico de una red local.

Una **puerta de enlace predeterminada** (*default gateway*) es el camino por el que el tráfico sale de la red local hacia redes remotas. Es como la puerta de una habitación: para ir al pasillo hay que pasar por ella.

## Qué necesita un host

| Dato | Para qué |
|---|---|
| Dirección IP y máscara de subred | Es lo mínimo. Permite hablar con la propia red |
| Puerta de enlace predeterminada | Hace falta para llegar a destinos de otras redes |

## Cómo decide

1. Aplica la máscara a su propia dirección y a la de destino con la operación binaria **AND**.
2. Compara las dos partes de red.
3. Si son iguales, el destino es local y le envía el mensaje directamente.
4. Si son distintas, usa **ARP** para averiguar la dirección MAC de la puerta de enlace y le entrega el paquete.

Dos departamentos que consultan el mismo servidor de Internet tienen puertas de enlace diferentes, porque entran al router por interfaces distintas.

## Un error frecuente

Que la puerta de enlace configurada **no esté en la misma red local** que el host. En el video, el instructor escribe 11 en lugar de 1 y su computadora ya no puede usar ARP para llegar a ella.

> **Nota de precisión.** La transcripción dice «ING binario» y «alojar»: se refiere a la operación AND y a *host*. No aclara en qué octeto se escribió el 11. Por la explicación, sería uno de la parte de red.

> **Complemento.** Si el error está en la parte de host, la puerta de enlace parece correcta, pero nadie contesta la consulta ARP. El síntoma es el mismo: la red local funciona y el resto no.

## Repaso rápido

- La puerta de enlace siempre está en la misma red que el host.
- Para un destino remoto, el paquete lleva la IP del destino y la trama, la MAC del router.

---

[Siguiente: Routers como puertas de enlace →](02-routers-como-puertas-de-enlace.md) · [Glosario del módulo](../referencias/glosario-modulo-12.md)
