# 7.2.1 Switches Ethernet

[← Anterior: La trama de Ethernet](02-trama-de-ethernet.md) · [Índice del módulo](README.md) · [Siguiente: Tablas de direcciones MAC →](04-tablas-de-direcciones-mac.md)

> **Sección del curso:** 7.2.1 (video)
> **Objetivo:** explicar cómo un switch reenvía una trama.

## Un equipo de capa 2

Los switches (conmutadores) Ethernet operan en la **capa 2**, enlace de datos, del modelo OSI, porque deciden según la información del encabezado Ethernet. Para eso tienen una **tabla de direcciones MAC**.

## Ejemplo con la tabla completa

| Host | MAC abreviada | Puerto |
|---|---|---|
| H1 | AAAA | Fa0/1 |
| H2 | BBBB | Fa0/2 |
| H3 | CCCC | Fa0/3 |
| H4 | DDDD | Fa0/4 |

1. H1 crea una trama con origen AAAA y destino DDDD.
2. El switch la recibe por Fa0/1.
3. Mira la MAC de **destino** y la busca en la tabla.
4. Encuentra DDDD en Fa0/4 y reenvía la trama **solo por ese puerto**.

**Fa** es la abreviatura de *Fast Ethernet*.

## Repaso rápido

- El switch reenvía según la MAC de destino.
- Si la conoce, usa un solo puerto.

---

[← Anterior: La trama de Ethernet](02-trama-de-ethernet.md) · [Siguiente: Tablas de direcciones MAC →](04-tablas-de-direcciones-mac.md) · [Glosario del módulo](../referencias/glosario-modulo-07.md)
