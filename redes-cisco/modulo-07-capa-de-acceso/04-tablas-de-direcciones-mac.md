# 7.2.2 Tablas de direcciones MAC

[← Anterior: Switches Ethernet](03-switches-ethernet.md) · [Índice del módulo](README.md)

> **Sección del curso:** 7.2.2 (video)
> **Objetivo:** explicar cómo un switch construye su tabla de direcciones MAC.

## Dos pasos con cada trama

1. **Aprender.** Mira la MAC de **origen**. Si no está en la tabla, la agrega junto con el puerto por el que entró.
2. **Reenviar.** Mira la MAC de **destino**. Si está en la tabla, envía por ese puerto. Si no, envía por todos los puertos excepto el de entrada.

El segundo caso se llama **unidifusión desconocida**. El switch actúa entonces como los antiguos *hubs*.

## Ejemplo con la tabla vacía

| Trama | Qué aprende | Cómo reenvía |
|---|---|---|
| H1 a H4 | AA-AA está en Fa0/1 | No conoce DD-DD: sale por Fa0/2, Fa0/3 y Fa0/4 |
| H4 a H1 | DD-DD está en Fa0/4 | Conoce AA-AA: sale solo por Fa0/1 |
| H1 a H4 | Nada nuevo | Conoce DD-DD: sale solo por Fa0/4 |

En la primera trama, H2 y H3 comparan la MAC de destino con la propia, ven que no coincide e ignoran el resto. H4 la acepta.

Los switches suelen conservar cada dirección unos **cinco minutos**.

> **Complemento.** El tiempo vuelve a empezar cada vez que llega una trama de esa dirección.

## Repaso rápido

- Aprende con el origen y reenvía con el destino.
- Lo desconocido se envía a todos los demás puertos.
- Las entradas caducan.

---

[← Anterior: Switches Ethernet](03-switches-ethernet.md) · [Glosario del módulo](../referencias/glosario-modulo-07.md)
